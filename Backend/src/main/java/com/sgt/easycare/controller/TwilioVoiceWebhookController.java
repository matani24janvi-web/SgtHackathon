package com.sgt.easycare.controller;

import com.sgt.easycare.service.ReminderService;
import com.sgt.easycare.service.TwilioRequestValidator;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TwilioVoiceWebhookController {
    @Autowired
    ReminderService reminderService;

    @Autowired
    TwilioRequestValidator twilioRequestValidator;

    // Cheat: Twilio asks for the prompt after the patient answers; this returns medicine reminder TwiML.
    @PostMapping(value = "/api/twilio/voice/reminders/{patientId}/{reminderId}/prompt",
            produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> reminderPrompt(@PathVariable String patientId,
                                                 @PathVariable String reminderId,
                                                 HttpServletRequest request) {
        twilioRequestValidator.validateOrThrow(request);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_XML)
                .body(reminderService.buildVoiceReminderPrompt(patientId, reminderId));
    }

    // Cheat: Twilio posts speech or keypad input here; the service records only a recognized Taken/Snooze/Skip choice.
    @PostMapping(value = "/api/twilio/voice/reminders/{patientId}/{reminderId}/answer",
            produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> reminderAnswer(@PathVariable String patientId,
                                                 @PathVariable String reminderId,
                                                 @RequestParam(name = "SpeechResult", required = false) String speechResult,
                                                 @RequestParam(name = "Digits", required = false) String digits,
                                                 HttpServletRequest request) {
        twilioRequestValidator.validateOrThrow(request);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_XML)
                .body(reminderService.recordVoiceReminderAnswer(patientId, reminderId, speechResult, digits));
    }
}
