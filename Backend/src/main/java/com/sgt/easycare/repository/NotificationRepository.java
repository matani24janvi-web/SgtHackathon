package com.sgt.easycare.repository;

import com.sgt.easycare.dto.NotificationPreferenceRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class NotificationRepository extends PendingSqlRepository {

    // Cheat: Reads the patient's saved delivery preferences, defaulting to off.
    public Map<String, Object> getPreferences(String patientId) {
        if (findOne("SELECT patient_id FROM patients WHERE patient_id = ?", patientId) == null)
            throw new ResourceNotFoundException("Patient not found");
        Map<String, Object> row = findOne("""
                SELECT sms_enabled AS smsEnabled, whatsapp_enabled AS whatsappEnabled,
                       telegram_enabled AS telegramEnabled
                FROM notification_preferences WHERE patient_id = ?
                """, patientId);
        return row == null ? Map.of("smsEnabled", false, "whatsappEnabled", false, "telegramEnabled", false) : row;
    }

    // Cheat: Saves the selected delivery channels and returns the updated settings.
    public Map<String, Object> updatePreferences(String patientId, NotificationPreferenceRequestDTO request) {
        Map<String, Object> current = getPreferences(patientId);
        boolean sms = request.getSmsEnabled() == null ? enabled(current.get("smsEnabled")) : request.getSmsEnabled();
        boolean whatsapp = request.getWhatsappEnabled() == null ? enabled(current.get("whatsappEnabled")) : request.getWhatsappEnabled();
        boolean telegram = request.getTelegramEnabled() == null ? enabled(current.get("telegramEnabled")) : request.getTelegramEnabled();
        jdbcTemplate.update("""
                INSERT INTO notification_preferences (patient_id, sms_enabled, whatsapp_enabled, telegram_enabled)
                VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE sms_enabled = VALUES(sms_enabled),
                whatsapp_enabled = VALUES(whatsapp_enabled), telegram_enabled = VALUES(telegram_enabled)
                """, patientId, sms, whatsapp, telegram);
        return getPreferences(patientId);
    }

    private boolean enabled(Object value) {
        return Boolean.TRUE.equals(value) || (value instanceof Number n && n.intValue() != 0);
    }

    // Cheat: Overdue pending doses are marked missed and selected as caregiver-visible alert rows.
    public List<Map<String, Object>> getMissedDoseAlerts(String patientId) {
        jdbcTemplate.update("""
                UPDATE dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                SET d.action = 'MISSED'
                WHERE m.patient_id = ? AND ((d.action = 'PENDING' AND d.scheduled_at < DATE_SUB(NOW(), INTERVAL 15 MINUTE))
                    OR (d.action = 'SNOOZED' AND d.snoozed_until < DATE_SUB(NOW(), INTERVAL 15 MINUTE)))
                """, patientId);
        return jdbcTemplate.queryForList("""
                SELECT d.dose_log_id AS reminderId, m.medicine_id AS medicineId,
                       m.medicine_name AS medicineName, m.dosage AS dose, d.scheduled_at AS scheduledAt
                FROM dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                WHERE m.patient_id = ? AND d.action = 'MISSED'
                ORDER BY d.scheduled_at DESC
                """, patientId);
    }

    // Cheat: A test SMS attempt is saved in notifications so its delivery status can be reviewed later.
    public Map<String, Object> createTestSmsRecord(String patientId, String recipientPhone, String message) {
        if (findOne("SELECT patient_id FROM patients WHERE patient_id = ?", patientId) == null) {
            throw new ResourceNotFoundException("Patient not found");
        }
        Map<String, Object> user = findOne("SELECT user_id FROM users WHERE phone_number = ? LIMIT 1", recipientPhone);
        String recipientUserId = user == null ? null : String.valueOf(user.get("user_id"));
        String notificationId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO notifications
                    (notification_id, patient_id, recipient_user_id, notification_type, channel, message, delivery_status)
                VALUES (?, ?, ?, 'GENERAL', 'SMS', ?, 'PENDING')
                """, notificationId, patientId, recipientUserId, message);
        return Map.of("notificationId", notificationId, "patientId", patientId,
                "recipientPhone", recipientPhone, "message", message, "deliveryStatus", "PENDING");
    }

    // Cheat: Saves a pending WhatsApp test delivery in the notifications table before Twilio is called.
    public Map<String, Object> createTestWhatsAppRecord(String patientId, String recipientPhone, String message) {
        if (findOne("SELECT patient_id FROM patients WHERE patient_id = ?", patientId) == null) {
            throw new ResourceNotFoundException("Patient not found");
        }
        Map<String, Object> user = findOne("SELECT user_id FROM users WHERE phone_number = ? LIMIT 1", recipientPhone);
        String recipientUserId = user == null ? null : String.valueOf(user.get("user_id"));
        String notificationId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO notifications
                    (notification_id, patient_id, recipient_user_id, notification_type, channel, message, delivery_status)
                VALUES (?, ?, ?, 'GENERAL', 'WHATSAPP', ?, 'PENDING')
                """, notificationId, patientId, recipientUserId, message);
        return Map.of("notificationId", notificationId, "patientId", patientId,
                "recipientPhone", recipientPhone, "message", message, "deliveryStatus", "PENDING");
    }

    // Cheat: Twilio response updates the notification row to SENT or FAILED with a sent timestamp.
    public void updateDeliveryStatus(String notificationId, boolean sent) {
        jdbcTemplate.update("""
                UPDATE notifications
                SET delivery_status = ?, sent_at = CASE WHEN ? THEN NOW() ELSE sent_at END
                WHERE notification_id = ?
                """, sent ? "SENT" : "FAILED", sent, notificationId);
    }

    // Cheat: A caregiver-directed missed-dose SMS is inserted with its patient, dose, and recipient user IDs.
    public String createMissedDoseSmsRecord(String patientId, String reminderId,
                                            String recipientUserId, String message) {
        String notificationId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO notifications
                    (notification_id, patient_id, recipient_user_id, dose_log_id,
                     notification_type, channel, message, delivery_status)
                VALUES (?, ?, ?, ?, 'MISSED_DOSE', 'SMS', ?, 'PENDING')
                """, notificationId, patientId, recipientUserId, reminderId, message);
        return notificationId;
    }

    // Cheat: Returns a missed dose and linked caregivers who have a phone number to receive its SMS alert.
    public List<Map<String, Object>> getMissedDoseSmsRecipients(String patientId, String reminderId) {
        Map<String, Object> dose = findOne("""
                SELECT d.dose_log_id
                FROM dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                WHERE m.patient_id = ? AND d.dose_log_id = ? AND d.action = 'MISSED'
                """, patientId, reminderId);
        if (dose == null) throw new ResourceNotFoundException("Missed dose not found for this patient");
        return jdbcTemplate.queryForList("""
                SELECT u.user_id AS recipientUserId, u.full_name AS caregiverName,
                       u.phone_number AS recipientPhone, d.dose_log_id AS reminderId,
                       m.medicine_name AS medicineName, m.dosage AS dose, d.scheduled_at AS scheduledAt
                FROM dose_logs d
                JOIN medication_schedules s ON s.schedule_id = d.schedule_id
                JOIN medicines m ON m.medicine_id = s.medicine_id
                JOIN caregiver_patients cp ON cp.patient_id = m.patient_id AND cp.permission_level = 'MANAGE'
                JOIN users u ON u.user_id = cp.caregiver_id AND u.is_active = TRUE
                WHERE m.patient_id = ? AND d.dose_log_id = ? AND d.action = 'MISSED'
                  AND u.phone_number IS NOT NULL AND u.phone_number <> ''
                """, patientId, reminderId);
    }
}
