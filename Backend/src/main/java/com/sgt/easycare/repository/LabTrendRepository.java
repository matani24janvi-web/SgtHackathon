package com.sgt.easycare.repository;

import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Repository
public class LabTrendRepository extends PendingSqlRepository {

    // Cheat: Confirmed metrics are selected from lab_results, optionally filtered by test name and dates.
    public List<Map<String, Object>> getTrends(String patientId, String metric, String from, String to) {
        StringBuilder sql = new StringBuilder("""
                SELECT lab_result_id AS labResultId, document_id AS documentId, test_name AS testName, test_value AS value,
                       textual_value AS textualValue, unit, reference_min AS referenceMin,
                       reference_max AS referenceMax, test_date AS testDate,
                       verification_status AS verificationStatus
                FROM lab_results
                WHERE patient_id = ? AND verification_status IN ('VERIFIED', 'CORRECTED')
                """);
        List<Object> parameters = new ArrayList<>();
        parameters.add(patientId);
        if (metric != null && !metric.isBlank()) {
            sql.append(" AND LOWER(test_name) = LOWER(?)");
            parameters.add(metric.trim());
        }
        if (from != null && !from.isBlank()) {
            sql.append(" AND test_date >= ?");
            parameters.add(from);
        }
        if (to != null && !to.isBlank()) {
            sql.append(" AND test_date <= ?");
            parameters.add(to);
        }
        sql.append(" ORDER BY test_name, test_date");
        return jdbcTemplate.queryForList(sql.toString(), parameters.toArray());
    }
}
