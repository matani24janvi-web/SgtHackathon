package com.sgt.easycare.controller;

import com.sgt.easycare.dto.DoseActionRequestDTO;
import com.sgt.easycare.dto.VoiceReminderCallRequestDTO;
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
    public ResponseEntity<?> getToday(@PathVariable String patientId) {
        return ResponseEntity.ok(reminderService.getToday(patientId));
    }

    // Cheat: Taken, Snooze, or Skip action comes here; the service will save the dose action and update adherence.
    @PostMapping("/{reminderId}/actions")
    public ResponseEntity<?> recordAction(@PathVariable String patientId,
                                                             @PathVariable String reminderId,
                                                             @Valid @RequestBody DoseActionRequestDTO request) {
        return ResponseEntity.ok(reminderService.recordAction(patientId, reminderId, request));
    }

    // Cheat: A confirmed call request goes to ReminderService, which checks the pending dose before asking Twilio to call.
    @PostMapping("/{reminderId}/voice-call")
    public ResponseEntity<?> startVoiceReminderCall(@PathVariable String patientId,
                                                    @PathVariable String reminderId,
                                                    @Valid @RequestBody VoiceReminderCallRequestDTO request) {
        return ResponseEntity.accepted().body(reminderService.startVoiceReminderCall(
                patientId, reminderId, request.getRecipientPhone()));
    }

    // Cheat: Caregiver dashboard requests adherence and missed doses; the service will summarize recorded actions.
    @GetMapping("/adherence")
    public ResponseEntity<?> getAdherence(@PathVariable String patientId) {
        return ResponseEntity.ok(reminderService.getAdherence(patientId));
    }
}
