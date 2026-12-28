package com.sgt.easycare.service;

import com.sgt.easycare.dto.ReportShareRequestDTO;
import com.sgt.easycare.repository.HealthReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class HealthReportService {
    @Autowired
    HealthReportRepository healthReportRepository;

    // Cheat: Asks the repository for confirmed report data and assembles a health report response.
    public Map<String, Object> generate(String patientId) { return healthReportRepository.generate(patientId); }

    // Cheat: Shared report links are checked against their stored hash and expiry.
    public Map<String, Object> readSharedReport(String token) {
        if (token == null || token.length() > 100) throw new IllegalArgumentException("Invalid share token");
        return healthReportRepository.readSharedReport(token);
    }

    // Cheat: Validates a short share lifetime and asks the repository to create a secure report share record.
    public Map<String, Object> createShare(String patientId, String reportId, ReportShareRequestDTO request) {
        if (request.getExpiresInMinutes() != null && (request.getExpiresInMinutes() < 5 || request.getExpiresInMinutes() > 1440)) {
            throw new IllegalArgumentException("Share expiry must be between 5 minutes and 24 hours");
        }
        if (request.getAccessType() != null && !java.util.Set.of("HEALTH_REPORT", "MEDICATION_ADHERENCE", "BOTH")
                .contains(request.getAccessType().trim().toUpperCase())) {
            throw new IllegalArgumentException("Access type must be HEALTH_REPORT, MEDICATION_ADHERENCE, or BOTH");
        }
        return healthReportRepository.createShare(patientId, reportId, request);
    }

    // Cheat: Forwards the report delivery request to the repository after the delivery integration is selected.
    public Map<String, Object> sendToDoctor(String patientId, String reportId) {
        return healthReportRepository.sendToDoctor(patientId, reportId);
    }
}
