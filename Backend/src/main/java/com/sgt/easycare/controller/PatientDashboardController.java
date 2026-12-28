package com.sgt.easycare.controller;

import com.sgt.easycare.service.PatientDashboardService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/dashboard")
public class PatientDashboardController {
    private final PatientDashboardService service;

    public PatientDashboardController(PatientDashboardService service) {
        this.service = service;
    }

    // Cheat: The dashboard loads the patient's saved profile, doses, reports and contacts through the service.
    @GetMapping
    public Map<String, Object> getDashboard(@PathVariable String patientId) {
        return service.load(patientId);
    }
}
