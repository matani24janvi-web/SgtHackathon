package com.sgt.easycare.repository;

import com.sgt.easycare.dto.CaregiverPatientCreateRequestDTO;
import com.sgt.easycare.dto.ConsentUpdateRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class CaregiverRepository extends PendingSqlRepository {

    // Cheat: Caregiver registration inserts an account row and returns its safe public fields.
    public Map<String, Object> register(String name, String email, String phoneNumber, String passwordHash) {
        String userId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO users (user_id, full_name, email, password_hash, role, phone_number)
                VALUES (?, ?, ?, ?, 'CAREGIVER', ?)
                """, userId, name, email, passwordHash, phoneNumber);
        return findOne("SELECT user_id AS caregiverId, full_name AS name, email, phone_number AS phoneNumber, role "
                + "FROM users WHERE user_id = ?", userId);
    }

    // Cheat: Login lookup returns the caregiver account hash for service-level password verification.
    public Map<String, Object> loginAccount(String email) {
        return findOne("""
                SELECT user_id AS caregiverId, full_name AS name, email, phone_number AS phoneNumber,
                       password_hash, role
                FROM users
                WHERE LOWER(email) = LOWER(?) AND role = 'CAREGIVER' AND is_active = TRUE
                """, email);
    }

    // Cheat: Patient and caregiver link are saved together, with an optional primary emergency contact.
    @Transactional
    public Map<String, Object> createPatient(String caregiverId, CaregiverPatientCreateRequestDTO request, String passwordHash) {
        String patientId = UUID.randomUUID().toString();
        String linkId = UUID.randomUUID().toString();
        String doctorId = request.getDoctorId();
        if (doctorId == null && request.getDoctorName() != null && !request.getDoctorName().isBlank()) {
            doctorId = UUID.randomUUID().toString();
            jdbcTemplate.update("INSERT INTO doctors (doctor_id, doctor_name) VALUES (?, ?)",
                    doctorId, request.getDoctorName().trim());
        }
        String userId = null;
        if (passwordHash != null) {
            userId = UUID.randomUUID().toString();
            jdbcTemplate.update("""
                    INSERT INTO users (user_id, full_name, email, password_hash, role)
                    VALUES (?, ?, ?, ?, 'PATIENT')
                    """, userId, request.getName(), request.getEmail(), passwordHash);
        }
        jdbcTemplate.update("""
                INSERT INTO patients (patient_id, user_id, full_name, date_of_birth, gender, blood_group,
                    medical_history, known_allergies, onboarding_source, preferred_language, doctor_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CAREGIVER', 'ENGLISH', ?)
                """, patientId, userId, request.getName(), request.getDateOfBirth(), request.getGender(),
                request.getBloodGroup(), request.getMedicalHistory(), request.getAllergies(), doctorId);

        jdbcTemplate.update("""
                INSERT INTO caregiver_patients
                    (caregiver_patient_id, caregiver_id, patient_id, relationship, permission_level)
                VALUES (?, ?, ?, ?, 'MANAGE')
                """, linkId, caregiverId, patientId, request.getRelationship());

        if (request.getEmergencyPhone() != null && !request.getEmergencyPhone().isBlank()) {
            jdbcTemplate.update("""
                    INSERT INTO emergency_contacts
                        (contact_id, patient_id, contact_name, relationship, phone_number, priority_order)
                    SELECT ?, ?, full_name, 'Primary caregiver', ?, 1
                    FROM users WHERE user_id = ?
                    """, UUID.randomUUID().toString(), patientId, request.getEmergencyPhone(), caregiverId);
        }
        return findOne("SELECT patient_id AS patientId, full_name AS name, date_of_birth AS dateOfBirth, "
                + "gender, blood_group AS bloodGroup, medical_history AS medicalHistory, "
                + "known_allergies AS allergies, onboarding_source AS onboardingSource "
                + "FROM patients WHERE patient_id = ?", patientId);
    }

    // Cheat: Caregiver dashboard loads only profiles linked to this caregiver in caregiver_patients.
    public List<Map<String, Object>> getPatients(String caregiverId) {
        return jdbcTemplate.queryForList("""
                SELECT p.patient_id AS patientId, p.full_name AS name, p.date_of_birth AS dateOfBirth,
                       p.gender, p.blood_group AS bloodGroup, p.known_allergies AS allergies,
                       cp.relationship, cp.permission_level AS permissionLevel, cp.linked_at AS linkedAt
                FROM caregiver_patients cp
                JOIN patients p ON p.patient_id = cp.patient_id
                WHERE cp.caregiver_id = ?
                ORDER BY p.full_name
                """, caregiverId);
    }

    // Cheat: Consent true creates or updates the caregiver link; consent false removes that link.
    @Transactional
    public Map<String, Object> updateConsent(String caregiverId, String patientId, ConsentUpdateRequestDTO request) {
        if (Boolean.TRUE.equals(request.getConsentGranted())) {
            if (findOne("SELECT user_id FROM users WHERE user_id = ? AND role = 'CAREGIVER'", caregiverId) == null) {
                throw new ResourceNotFoundException("Caregiver account not found");
            }
            if (findOne("SELECT patient_id FROM patients WHERE patient_id = ?", patientId) == null) {
                throw new ResourceNotFoundException("Patient profile not found; use its patientId, not userId");
            }
            String permission = "MANAGE".equalsIgnoreCase(request.getAccessLevel()) ? "MANAGE" : "VIEW";
            jdbcTemplate.update("""
                    INSERT INTO caregiver_patients
                        (caregiver_patient_id, caregiver_id, patient_id, permission_level)
                    VALUES (?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE permission_level = VALUES(permission_level)
                    """, UUID.randomUUID().toString(), caregiverId, patientId, permission);
            return Map.of("caregiverId", caregiverId, "patientId", patientId,
                    "consentGranted", true, "accessLevel", permission);
        }
        jdbcTemplate.update("DELETE FROM caregiver_patients WHERE caregiver_id = ? AND patient_id = ?",
                caregiverId, patientId);
        return Map.of("caregiverId", caregiverId, "patientId", patientId, "consentGranted", false);
    }
}
