package com.sgt.easycare.repository;

import com.sgt.easycare.dto.EmergencyContactRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class EmergencyContactRepository extends PendingSqlRepository {

    // Cheat: Patient contact list is selected from emergency_contacts in priority order.
    public List<Map<String, Object>> getContacts(String patientId) {
        return jdbcTemplate.queryForList("""
                SELECT contact_id AS contactId, patient_id AS patientId, contact_name AS name,
                       relationship, phone_number AS phone, priority_order AS priorityOrder
                FROM emergency_contacts
                WHERE patient_id = ?
                ORDER BY priority_order, created_at
                """, patientId);
    }

    // Cheat: New contact details become a row in emergency_contacts for this patient.
    public Map<String, Object> addContact(String patientId, EmergencyContactRequestDTO request) {
        String contactId = UUID.randomUUID().toString();
        int priority = request.getPriorityOrder() == null ? 1 : request.getPriorityOrder();
        jdbcTemplate.update("""
                INSERT INTO emergency_contacts
                    (contact_id, patient_id, contact_name, relationship, phone_number, priority_order)
                VALUES (?, ?, ?, ?, ?, ?)
                """, contactId, patientId, request.getName(), request.getRelation(), request.getPhone(), priority);
        return findOne("""
                SELECT contact_id AS contactId, patient_id AS patientId, contact_name AS name,
                       relationship, phone_number AS phone, priority_order AS priorityOrder
                FROM emergency_contacts WHERE contact_id = ?
                """, contactId);
    }

    // Cheat: SOS creates an in-app emergency notification row; calling/SMS providers are separate integrations.
    public Map<String, Object> sendSos(String patientId) {
        String notificationId = UUID.randomUUID().toString();
        int inserted = jdbcTemplate.update("""
                INSERT INTO notifications (notification_id, patient_id, notification_type, channel, message)
                VALUES (?, ?, 'EMERGENCY', 'APP', 'Emergency SOS requested from the patient dashboard')
                """, notificationId, patientId);
        return Map.of("notificationId", notificationId, "patientId", patientId,
                "saved", inserted == 1, "delivery", "APP_ONLY");
    }
}
