package com.sgt.easycare.controller;

import com.sgt.easycare.dto.AppointmentNotificationRequestDTO;
import com.sgt.easycare.dto.NotificationPreferenceRequestDTO;
import com.sgt.easycare.dto.TwilioSmsTestRequestDTO;
import com.sgt.easycare.dto.TwilioWhatsAppTestRequestDTO;
import com.sgt.easycare.service.NotificationService;
import jakarta.validation.Valid;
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
    public ResponseEntity<?> getPreferences(@PathVariable String patientId) {
        return ResponseEntity.ok(notificationService.getPreferences(patientId));
    }

    // Cheat: Notification settings changes go to NotificationService and then NotificationRepository.
    @PutMapping("/preferences")
    public ResponseEntity<?> updatePreferences(@PathVariable String patientId,
                                               @RequestBody NotificationPreferenceRequestDTO request) {
        return ResponseEntity.ok(notificationService.updatePreferences(patientId, request));
    }

    // Cheat: Caregiver dashboard gets missed-dose alerts through NotificationService.
    @GetMapping("/missed-dose-alerts")
    public ResponseEntity<?> getMissedDoseAlerts(@PathVariable String patientId) {
        return ResponseEntity.ok(notificationService.getMissedDoseAlerts(patientId));
    }

    // Cheat: An explicit test request sends one fixed synthetic SMS through Twilio and records its delivery result.
    @PostMapping("/sms/test")
    public ResponseEntity<?> sendTestSms(@PathVariable String patientId,
                                         @Valid @RequestBody TwilioSmsTestRequestDTO request) {
        return ResponseEntity.ok(notificationService.sendTestSms(patientId, request.getRecipientPhone()));
    }

    // Cheat: A WhatsApp test request goes to NotificationService, then TwilioWhatsAppService, and logs in notifications.
    @PostMapping("/whatsapp/test")
    public ResponseEntity<?> sendTestWhatsApp(@PathVariable String patientId,
                                              @Valid @RequestBody TwilioWhatsAppTestRequestDTO request) {
        return ResponseEntity.ok(notificationService.sendTestWhatsApp(patientId, request.getRecipientPhone()));
    }

    // Cheat: Sends a formatted doctor appointment reminder with COMING / NOT ATTENDING options via WhatsApp or SMS.
    @PostMapping("/appointments/notify")
    public ResponseEntity<?> sendAppointmentReminder(@PathVariable String patientId,
                                                     @Valid @RequestBody AppointmentNotificationRequestDTO request) {
        return ResponseEntity.ok(notificationService.sendAppointmentReminder(patientId, request));
    }

    // Cheat: Caregiver dashboard asks Twilio to text linked caregiver phones about one missed dose.
    @PostMapping("/missed-dose-alerts/{reminderId}/send-sms")
    public ResponseEntity<?> sendMissedDoseSms(@PathVariable String patientId,
                                               @PathVariable String reminderId) {
        return ResponseEntity.ok(notificationService.sendMissedDoseSms(patientId, reminderId));
    }
}
