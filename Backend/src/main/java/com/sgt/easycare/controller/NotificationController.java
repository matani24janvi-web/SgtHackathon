package com.sgt.easycare.controller;

import com.sgt.easycare.dto.NotificationPreferenceRequestDTO;
import com.sgt.easycare.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients/{patientId}/notifications")
public class NotificationController {
    @Autowired
    NotificationService notificationService;

    // Cheat: Notification settings screen loads the patient's selected delivery channels through NotificationService.
    @GetMapping("/preferences")
    public ResponseEntity<?> getPreferences(@PathVariable int patientId) {
        return ResponseEntity.ok(notificationService.getPreferences(patientId));
    }

    // Cheat: Notification settings changes go to NotificationService and then NotificationRepository.
    @PutMapping("/preferences")
    public ResponseEntity<?> updatePreferences(@PathVariable int patientId,
                                               @RequestBody NotificationPreferenceRequestDTO request) {
        return ResponseEntity.ok(notificationService.updatePreferences(patientId, request));
    }

    // Cheat: Caregiver dashboard gets missed-dose alerts through NotificationService.
    @GetMapping("/missed-dose-alerts")
    public ResponseEntity<?> getMissedDoseAlerts(@PathVariable int patientId) {
        return ResponseEntity.ok(notificationService.getMissedDoseAlerts(patientId));
    }
}
