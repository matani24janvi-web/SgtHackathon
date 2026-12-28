package com.sgt.easycare.repository;

import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Map;

@Repository
public class PatientDashboardRepository extends PendingSqlRepository {
    // Cheat: Loads saved reports and family links for the dashboard alongside the other repositories.
    public List<Map<String, Object>> reports(String patientId) {
        return jdbcTemplate.queryForList("""
                SELECT report_id AS reportId, document_id AS documentId, summary, language,
                       report_type AS reportType, generated_at AS generatedAt, status
                FROM health_reports WHERE patient_id = ? ORDER BY generated_at DESC
                """, patientId);
    }

    public List<Map<String, Object>> caregivers(String patientId) {
        return jdbcTemplate.queryForList("""
                SELECT u.user_id AS caregiverId, u.full_name AS name, cp.relationship,
                       cp.permission_level AS permissionLevel
                FROM caregiver_patients cp JOIN users u ON u.user_id = cp.caregiver_id
                WHERE cp.patient_id = ?
                """, patientId);
    }
}
