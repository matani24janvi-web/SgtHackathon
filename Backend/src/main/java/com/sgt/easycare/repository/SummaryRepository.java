package com.sgt.easycare.repository;

import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class SummaryRepository extends PendingSqlRepository {

    // Cheat: Only verified results from this patient's document can be summarized.
    public List<Map<String, Object>> getDocumentLabs(String patientId, String documentId) {
        if (findOne("SELECT document_id FROM medical_documents WHERE document_id = ? AND patient_id = ?",
                documentId, patientId) == null) throw new ResourceNotFoundException("Document not found");
        return jdbcTemplate.queryForList("""
                SELECT test_name AS testName, test_value AS value, textual_value AS textualValue, unit,
                       reference_min AS referenceMin, reference_max AS referenceMax, test_date AS testDate
                FROM lab_results WHERE patient_id = ? AND document_id = ?
                  AND verification_status IN ('VERIFIED', 'CORRECTED')
                ORDER BY test_name
                """, patientId, documentId);
    }

    // Cheat: Summary source query returns only the patient's selected report and human-verified lab values.
    public Map<String, Object> getConfirmedReportData(String patientId, String reportId) {
        Map<String, Object> report = findOne("""
                SELECT report_id AS reportId, patient_id AS patientId, document_id AS documentId,
                       summary, language, report_type AS reportType
                FROM health_reports WHERE report_id = ? AND patient_id = ?
                """, reportId, patientId);
        if (report == null) throw new ResourceNotFoundException("Health report not found for this patient");
        List<Map<String, Object>> labs = jdbcTemplate.queryForList("""
                SELECT test_name AS testName, test_value AS value, textual_value AS textualValue,
                       unit, reference_min AS referenceMin, reference_max AS referenceMax, test_date AS testDate
                FROM lab_results
                WHERE patient_id = ? AND verification_status IN ('VERIFIED', 'CORRECTED')
                  AND (? IS NULL OR document_id = ?)
                ORDER BY test_date DESC
                """, patientId, report.get("documentId"), report.get("documentId"));
        report.put("confirmedLabs", labs);
        return report;
    }

    // Cheat: Newly prepared English/Hindi/Marathi explanation is saved as another document_summary report row.
    public Map<String, Object> saveSummary(String patientId, String documentId, String language, String summary) {
        String reportId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO health_reports (report_id, patient_id, document_id, summary, language, report_type, status)
                VALUES (?, ?, ?, ?, ?, 'DOCUMENT_SUMMARY', 'READY')
                """, reportId, patientId, documentId, summary, language);
        return findOne("""
                SELECT report_id AS reportId, patient_id AS patientId, document_id AS documentId,
                       summary, language, report_type AS reportType, generated_at AS generatedAt, status
                FROM health_reports WHERE report_id = ?
                """, reportId);
    }
}
