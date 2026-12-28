package com.sgt.easycare.repository;

import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public class SummaryRepository extends PendingSqlRepository {
    // Cheat: Loads only confirmed report values before a safe multilingual summary is requested.
    public Map<String, Object> getConfirmedReportData(int patientId, int reportId) { return sqlPending("summary source data"); }
}
