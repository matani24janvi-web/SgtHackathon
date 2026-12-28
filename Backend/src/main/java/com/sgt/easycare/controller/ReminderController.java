package com.sgt.easycare.controller;

import com.sgt.easycare.dto.DoseActionRequestDTO;
import com.sgt.easycare.service.ReminderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/reminders")
public class ReminderController {
    @Autowired
    ReminderService reminderService;

    // Cheat: Dashboard requests today's medicine slots; the service will return Morning/Afternoon/Night reminders.
    @GetMapping("/today")
    public ResponseEntity<?> getToday(@PathVariable int patientId) {
        return ResponseEntity.ok(reminderService.getToday(patientId));
    }

    // Cheat: Taken, Snooze, or Skip action comes here; the service will save the dose action and update adherence.
    @PostMapping("/{reminderId}/actions")
    public ResponseEntity<?> recordAction(@PathVariable int patientId,
                                                             @PathVariable int reminderId,
                                                             @Valid @RequestBody DoseActionRequestDTO request) {
        return ResponseEntity.ok(reminderService.recordAction(patientId, reminderId, request));
    }

    // Cheat: Caregiver dashboard requests adherence and missed doses; the service will summarize recorded actions.
    @GetMapping("/adherence")
    public ResponseEntity<?> getAdherence(@PathVariable int patientId) {
        return ResponseEntity.ok(reminderService.getAdherence(patientId));
    }
}
