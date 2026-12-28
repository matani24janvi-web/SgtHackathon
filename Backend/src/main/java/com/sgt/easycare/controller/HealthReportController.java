package com.sgt.easycare.controller;

import com.sgt.easycare.dto.ReportShareRequestDTO;
import com.sgt.easycare.service.HealthReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/health-reports")
public class HealthReportController {
    @Autowired
    HealthReportService healthReportService;

    // Cheat: Patient or caregiver requests a report; the service will assemble confirmed labs and medicine history.
    @PostMapping
    public ResponseEntity<?> generateReport(@PathVariable String patientId) {
        return ResponseEntity.ok(healthReportService.generate(patientId));
    }

    // Cheat: User requests a secure QR share; the service will create a time-limited share reference.
    @PostMapping("/{reportId}/share")
    public ResponseEntity<?> createShare(@PathVariable String patientId,
                                                            @PathVariable String reportId,
                                                            @RequestBody ReportShareRequestDTO request) {
        return ResponseEntity.ok(healthReportService.createShare(patientId, reportId, request));
    }

    // Cheat: Hospital/doctor delivery request comes here; the service will use the configured delivery integration.
    @PostMapping("/{reportId}/send-to-doctor")
    public ResponseEntity<?> sendToDoctor(@PathVariable String patientId,
                                                             @PathVariable String reportId) {
        return ResponseEntity.ok(healthReportService.sendToDoctor(patientId, reportId));
    }
}
