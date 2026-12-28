package com.sgt.easycare.repository;

import com.sgt.easycare.dto.MedicineRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Time;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Locale;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class MedicineRepository extends PendingSqlRepository {

    // Cheat: Patient medicine list joins medicines to enabled medication_schedules and returns each reminder time.
    public List<Map<String, Object>> getMedicines(String patientId) {
        return jdbcTemplate.queryForList("""
                SELECT m.medicine_id AS medicineId, m.patient_id AS patientId,
                       m.medicine_name AS name, m.dosage AS dose, m.instructions AS instruction,
                       m.start_date AS startDate, m.end_date AS endDate, m.total_quantity AS totalQuantity,
                       m.remaining_quantity AS remainingQuantity, m.quantity_unit AS quantityUnit,
                       m.low_stock_threshold AS lowStockThreshold, m.status,
                       s.schedule_id AS scheduleId, TIME_FORMAT(s.reminder_time, '%H:%i:%s') AS reminderTime,
                       s.frequency, s.is_enabled AS scheduleEnabled
                FROM medicines m
                LEFT JOIN medication_schedules s ON s.medicine_id = m.medicine_id AND s.is_enabled = TRUE
                WHERE m.patient_id = ?
                ORDER BY m.created_at DESC, s.reminder_time
                """, patientId);
    }

    // Cheat: Confirmed medicine and its first daily schedule are inserted together into medicines and medication_schedules.
    @Transactional
    public Map<String, Object> addMedicine(String patientId, MedicineRequestDTO request) {
        String medicineId = UUID.randomUUID().toString();
        String scheduleId = UUID.randomUUID().toString();
        LocalDate startDate = request.getStartDate() == null ? LocalDate.now() : request.getStartDate();
        Time reminderTime = Time.valueOf(parseTime(request.getTime()));
        jdbcTemplate.update("""
                INSERT INTO medicines
                    (medicine_id, patient_id, medicine_name, dosage, instructions, start_date,
                     end_date, total_quantity, remaining_quantity, quantity_unit, low_stock_threshold)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, medicineId, patientId, request.getName(), request.getDose(), request.getInstruction(),
                startDate, request.getEndDate(), request.getTotalQuantity(), request.getTotalQuantity(),
                request.getQuantityUnit(), request.getLowStockThreshold());
        jdbcTemplate.update("""
                INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency)
                VALUES (?, ?, ?, 'DAILY')
                """, scheduleId, medicineId, reminderTime);
        return findMedicine(medicineId, patientId);
    }

    // Cheat: Medicine edit updates details and its enabled reminder time in their two related tables.
    @Transactional
    public Map<String, Object> updateMedicine(String patientId, String medicineId, MedicineRequestDTO request) {
        int changed = jdbcTemplate.update("""
                UPDATE medicines
                SET medicine_name = ?, dosage = ?, instructions = ?, end_date = ?,
                    total_quantity = COALESCE(?, total_quantity), quantity_unit = ?,
                    low_stock_threshold = COALESCE(?, low_stock_threshold)
                WHERE medicine_id = ? AND patient_id = ?
                """, request.getName(), request.getDose(), request.getInstruction(), request.getEndDate(),
                request.getTotalQuantity(), request.getQuantityUnit(), request.getLowStockThreshold(), medicineId, patientId);
        if (changed == 0) throw new ResourceNotFoundException("Medicine not found");
        Time reminderTime = Time.valueOf(parseTime(request.getTime()));
        int scheduleChanged = jdbcTemplate.update("""
                UPDATE medication_schedules SET reminder_time = ?
                WHERE medicine_id = ? AND is_enabled = TRUE
                """, reminderTime, medicineId);
        if (scheduleChanged == 0) {
            jdbcTemplate.update("""
                    INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency)
                    VALUES (?, ?, ?, 'DAILY')
                    """, UUID.randomUUID().toString(), medicineId, reminderTime);
        }
        return findMedicine(medicineId, patientId);
    }

    // Cheat: Medicine history joins schedule occurrences to dose_logs and returns actions newest first.
    public List<Map<String, Object>> getHistory(String patientId, String medicineId) {
        return jdbcTemplate.queryForList("""
                SELECT d.dose_log_id AS doseLogId, d.scheduled_at AS scheduledAt, d.action,
                       d.action_at AS actionAt, d.snoozed_until AS snoozedUntil, d.notes
                FROM medicines m
                JOIN medication_schedules s ON s.medicine_id = m.medicine_id
                JOIN dose_logs d ON d.schedule_id = s.schedule_id
                WHERE m.patient_id = ? AND m.medicine_id = ?
                ORDER BY d.scheduled_at DESC
                """, patientId, medicineId);
    }

    // Cheat: One saved medicine row is reloaded with its enabled reminder schedule after an insert or edit.
    private Map<String, Object> findMedicine(String medicineId, String patientId) {
        return findOne("""
                SELECT m.medicine_id AS medicineId, m.patient_id AS patientId,
                       m.medicine_name AS name, m.dosage AS dose, m.instructions AS instruction,
                       m.start_date AS startDate, m.end_date AS endDate, m.total_quantity AS totalQuantity,
                       m.remaining_quantity AS remainingQuantity, m.quantity_unit AS quantityUnit,
                       m.low_stock_threshold AS lowStockThreshold, m.status,
                       s.schedule_id AS scheduleId, s.reminder_time AS reminderTime
                FROM medicines m
                LEFT JOIN medication_schedules s ON s.medicine_id = m.medicine_id AND s.is_enabled = TRUE
                WHERE m.medicine_id = ? AND m.patient_id = ?
                ORDER BY s.reminder_time LIMIT 1
                """, medicineId, patientId);
    }

    // Cheat: Accepts 24-hour or AM/PM time text and converts it to the SQL TIME value.
    private LocalTime parseTime(String value) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException("Reminder time is required");
        String normalized = value.trim().replaceAll("\\s+", " ").toUpperCase(Locale.ROOT);
        for (DateTimeFormatter formatter : List.of(DateTimeFormatter.ofPattern("h:mm a", Locale.US),
                DateTimeFormatter.ofPattern("hh:mm a", Locale.US), DateTimeFormatter.ofPattern("H:mm", Locale.ROOT))) {
            try {
                return LocalTime.parse(normalized, formatter);
            } catch (DateTimeParseException ignored) {
                // Try the next supported form.
            }
        }
        throw new IllegalArgumentException("Time must look like 08:00 AM or 20:00");
    }
}
