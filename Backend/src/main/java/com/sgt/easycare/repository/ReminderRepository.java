package com.sgt.easycare.repository;

import com.sgt.easycare.dto.DoseActionRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class ReminderRepository extends PendingSqlRepository {

    // Cheat: Today's active medicine schedules create pending dose rows once, then return them for the reminder screen.
    public List<Map<String, Object>> getToday(String patientId) {
        // Read schedules without locking joined tables, then insert each occurrence independently.
        // The unique (schedule_id, scheduled_at) key makes concurrent requests idempotent.
        List<Map<String, Object>> schedules = jdbcTemplate.queryForList("""
                SELECT s.schedule_id AS scheduleId, TIMESTAMP(CURRENT_DATE, s.reminder_time) AS scheduledAt
                FROM medication_schedules s
                JOIN medicines m ON m.medicine_id = s.medicine_id
                WHERE m.patient_id = ? AND m.status = 'ACTIVE' AND s.is_enabled = TRUE
                  AND s.frequency = 'DAILY' AND m.start_date <= CURRENT_DATE
                  AND (m.end_date IS NULL OR m.end_date >= CURRENT_DATE)
                """, patientId);
        for (Map<String, Object> schedule : schedules) {
            jdbcTemplate.update("""
                    INSERT IGNORE INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action)
                    VALUES (?, ?, ?, 'PENDING')
                    """, UUID.randomUUID().toString(), schedule.get("scheduleId"), schedule.get("scheduledAt"));
        }
        return jdbcTemplate.queryForList("""
                SELECT d.dose_log_id AS reminderId, d.schedule_id AS scheduleId,
                       m.medicine_id AS medicineId, m.medicine_name AS medicineName, m.dosage AS dose,
                       m.instructions AS instruction, TIME_FORMAT(s.reminder_time, '%H:%i:%s') AS reminderTime,
                       DATE_FORMAT(d.scheduled_at, '%Y-%m-%dT%H:%i:%s') AS scheduledAt, d.action,
                       DATE_FORMAT(d.action_at, '%Y-%m-%dT%H:%i:%s') AS actionAt,
                       DATE_FORMAT(d.snoozed_until, '%Y-%m-%dT%H:%i:%s') AS snoozedUntil,
                       m.remaining_quantity AS remainingQuantity
                FROM dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                WHERE m.patient_id = ? AND DATE(d.scheduled_at) = CURRENT_DATE
                ORDER BY s.reminder_time
                """, patientId);
    }

    // Cheat: Voice-call lookup verifies the dose belongs to this patient and returns only its saved reminder details.
    public Map<String, Object> getVoiceCallReminder(String patientId, String reminderId) {
        Map<String, Object> reminder = findOne("""
                SELECT d.dose_log_id AS reminderId, d.action, d.scheduled_at AS scheduledAt,
                       m.medicine_name AS medicineName, m.dosage AS dose
                FROM dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                WHERE m.patient_id = ? AND d.dose_log_id = ?
                  AND d.action IN ('PENDING', 'SNOOZED')
                """, patientId, reminderId);
        if (reminder == null) throw new ResourceNotFoundException("Pending reminder not found for this patient");
        return reminder;
    }

    // Cheat: Taken/Snooze/Skip updates one patient's dose_log row, with snooze fixed to fifteen minutes.
    @Transactional
    public Map<String, Object> recordAction(String patientId, String reminderId, DoseActionRequestDTO request) {
        String requested = request.getAction().trim().toUpperCase();
        String stored = "SNOOZE".equals(requested) ? "SNOOZED" : "SKIP".equals(requested) ? "SKIPPED" : requested;
        int changed = jdbcTemplate.update("""
                UPDATE dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                SET d.action = ?, d.action_at = NOW(),
                    d.snoozed_until = CASE WHEN ? = 'SNOOZED' THEN DATE_ADD(NOW(), INTERVAL 15 MINUTE) ELSE NULL END
                WHERE d.dose_log_id = ? AND m.patient_id = ? AND d.action IN ('PENDING', 'SNOOZED')
                """, stored, stored, reminderId, patientId);
        if (changed == 0) throw new ResourceNotFoundException("Pending reminder not found for this patient");
        if ("TAKEN".equals(stored)) {
            jdbcTemplate.update("""
                    UPDATE medicines m
                    JOIN medication_schedules s ON s.medicine_id = m.medicine_id
                    JOIN dose_logs d ON d.schedule_id = s.schedule_id
                    SET m.remaining_quantity = GREATEST(m.remaining_quantity - 1, 0)
                    WHERE d.dose_log_id = ? AND m.remaining_quantity IS NOT NULL
                    """, reminderId);
        }
        return findOne("""
                SELECT d.dose_log_id AS reminderId, d.schedule_id AS scheduleId, d.action,
                       d.scheduled_at AS scheduledAt, d.action_at AS actionAt, d.snoozed_until AS snoozedUntil
                FROM dose_logs d WHERE d.dose_log_id = ?
                """, reminderId);
    }

    // Cheat: Overdue pending doses are marked MISSED, then action totals are counted from dose_logs.
    @Transactional
    public Map<String, Object> getAdherence(String patientId) {
        jdbcTemplate.update("""
                UPDATE dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                SET d.action = 'MISSED'
                WHERE m.patient_id = ? AND ((d.action = 'PENDING' AND d.scheduled_at < DATE_SUB(NOW(), INTERVAL 15 MINUTE))
                    OR (d.action = 'SNOOZED' AND d.snoozed_until < DATE_SUB(NOW(), INTERVAL 15 MINUTE)))
                """, patientId);
        return findOne("""
                SELECT COUNT(*) AS totalDoses,
                       COALESCE(SUM(action = 'TAKEN'), 0) AS takenDoses,
                       COALESCE(SUM(action = 'SKIPPED'), 0) AS skippedDoses,
                       COALESCE(SUM(action = 'MISSED'), 0) AS missedDoses,
                       COALESCE(SUM(action IN ('PENDING', 'SNOOZED')), 0) AS pendingDoses
                FROM dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                WHERE m.patient_id = ? AND d.scheduled_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                """, patientId);
    }

    // Cheat: Caregiver alert list reads missed dose rows with their medicine names and scheduled times.
    public List<Map<String, Object>> getMissedDoseAlerts(String patientId) {
        return jdbcTemplate.queryForList("""
                SELECT d.dose_log_id AS reminderId, m.medicine_id AS medicineId,
                       m.medicine_name AS medicineName, m.dosage AS dose,
                       d.scheduled_at AS scheduledAt, d.action_at AS markedMissedAt
                FROM dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                WHERE m.patient_id = ? AND d.action = 'MISSED'
                ORDER BY d.scheduled_at DESC
                """, patientId);
    }
}
