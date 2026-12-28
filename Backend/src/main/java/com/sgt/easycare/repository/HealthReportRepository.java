package com.sgt.easycare.repository;

import com.sgt.easycare.dto.ReportShareRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class HealthReportRepository extends PendingSqlRepository {

    // Cheat: Confirmed labs and active medicines are summarized and persisted as a health_reports row.
    @Transactional
    public Map<String, Object> generate(String patientId) {
        Map<String, Object> patient = findOne("SELECT full_name FROM patients WHERE patient_id = ?", patientId);
        if (patient == null) throw new ResourceNotFoundException("Patient not found");
        List<Map<String, Object>> labs = jdbcTemplate.queryForList("""
                SELECT test_name, test_value, textual_value, unit, test_date
                FROM lab_results WHERE patient_id = ? AND verification_status IN ('VERIFIED', 'CORRECTED')
                ORDER BY test_date DESC LIMIT 20
                """, patientId);
        List<Map<String, Object>> medicines = jdbcTemplate.queryForList("""
                SELECT medicine_name, dosage FROM medicines WHERE patient_id = ? AND status = 'ACTIVE'
                ORDER BY medicine_name
                """, patientId);
        String summary = "Health record for " + patient.get("full_name") + ": " + labs.size()
                + " confirmed lab result(s) and " + medicines.size() + " active medicine(s) are recorded. "
                + "This is a record summary, not a diagnosis or treatment advice. Please discuss results with a doctor.";
        String reportId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO health_reports (report_id, patient_id, summary, language, report_type, status)
                VALUES (?, ?, ?, 'ENGLISH', 'CONSOLIDATED_HEALTH_REPORT', 'READY')
                """, reportId, patientId, summary);
        return findOne("""
                SELECT report_id AS reportId, patient_id AS patientId, summary, language,
                       report_type AS reportType, generated_at AS generatedAt, status
                FROM health_reports WHERE report_id = ?
                """, reportId);
    }

    // Cheat: Share request verifies report ownership, stores a SHA-256 token hash, and returns the raw token once.
    @Transactional
    public Map<String, Object> createShare(String patientId, String reportId, ReportShareRequestDTO request) {
        Map<String, Object> report = findOne("""
                SELECT report_id FROM health_reports WHERE report_id = ? AND patient_id = ?
                """, reportId, patientId);
        if (report == null) throw new ResourceNotFoundException("Health report not found for this patient");
        Map<String, Object> creator = findOne("""
                SELECT COALESCE(p.user_id, (
                    SELECT cp.caregiver_id FROM caregiver_patients cp
                    WHERE cp.patient_id = p.patient_id ORDER BY cp.linked_at LIMIT 1
                )) AS creatorId
                FROM patients p WHERE p.patient_id = ?
                """, patientId);
        if (creator == null || creator.get("creatorId") == null) {
            throw new IllegalArgumentException("A patient or linked caregiver account is required to create a share");
        }

        int minutes = request.getExpiresInMinutes() == null ? 60 : request.getExpiresInMinutes();
        String token = UUID.randomUUID() + UUID.randomUUID().toString().replace("-", "");
        String tokenHash = sha256(token);
        String shareId = UUID.randomUUID().toString();
        String accessType = request.getAccessType() == null ? "HEALTH_REPORT" : request.getAccessType().trim().toUpperCase();
        jdbcTemplate.update("""
                INSERT INTO report_share_tokens
                    (share_id, patient_id, created_by, token_hash, access_type, expires_at)
                VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))
                """, shareId, patientId, creator.get("creatorId"), tokenHash, accessType, minutes);
        return findOne("""
                SELECT share_id AS shareId, patient_id AS patientId, expires_at AS expiresAt,
                       access_type AS accessType, ? AS shareToken
                FROM report_share_tokens WHERE share_id = ?
                """, token, shareId);
    }

    // Cheat: Doctor delivery writes a PENDING report_deliveries record for the patient's assigned doctor and hospital.
    public Map<String, Object> sendToDoctor(String patientId, String reportId) {
        Map<String, Object> target = findOne("""
                SELECT p.hospital_id AS hospitalId, p.doctor_id AS doctorId,
                       COALESCE(p.user_id, (SELECT cp.caregiver_id FROM caregiver_patients cp
                           WHERE cp.patient_id = p.patient_id ORDER BY cp.linked_at LIMIT 1)) AS deliveredBy
                FROM patients p WHERE p.patient_id = ?
                """, patientId);
        if (target == null) throw new ResourceNotFoundException("Patient not found");
        if (target.get("hospitalId") == null || target.get("doctorId") == null) {
            throw new IllegalArgumentException("Patient must have an assigned hospital and doctor first");
        }
        if (findOne("SELECT report_id FROM health_reports WHERE report_id = ? AND patient_id = ?", reportId, patientId) == null) {
            throw new ResourceNotFoundException("Health report not found for this patient");
        }
        String deliveryId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO report_deliveries (delivery_id, report_id, hospital_id, doctor_id, delivered_by)
                VALUES (?, ?, ?, ?, ?)
                """, deliveryId, reportId, target.get("hospitalId"), target.get("doctorId"), target.get("deliveredBy"));
        return findOne("""
                SELECT delivery_id AS deliveryId, report_id AS reportId, hospital_id AS hospitalId,
                       doctor_id AS doctorId, delivery_status AS deliveryStatus, created_at AS createdAt
                FROM report_deliveries WHERE delivery_id = ?
                """, deliveryId);
    }

    // Cheat: Converts a one-time raw QR token into the fixed-length hash stored in report_share_tokens.
    private String sha256(String token) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception exception) {
            throw new IllegalStateException("Could not create secure report token", exception);
        }
    }
}
