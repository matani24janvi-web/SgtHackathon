package com.sgt.easycare.repository;

import com.sgt.easycare.dto.ReportShareRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public class HealthReportRepository extends PendingSqlRepository {
    // Cheat: Confirmed report data select SQL will be added after report/lab/medicine relationships are confirmed.
    public Map<String, Object> generate(int patientId) { return sqlPending("health report generation"); }
    // Cheat: Expiring share-token insert SQL will be added after the sharing schema is confirmed.
    public Map<String, Object> createShare(int patientId, int reportId, ReportShareRequestDTO request) { return sqlPending("report sharing"); }
    // Cheat: Doctor delivery record SQL will be added after report recipient fields are confirmed.
    public Map<String, Object> sendToDoctor(int patientId, int reportId) { return sqlPending("doctor report delivery"); }
}
