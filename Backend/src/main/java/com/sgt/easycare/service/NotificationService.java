package com.sgt.easycare.service;

import com.sgt.easycare.dto.NotificationPreferenceRequestDTO;
import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import com.sgt.easycare.exception.ResourceNotFoundException;
import com.sgt.easycare.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.List;
import java.util.ArrayList;
import java.util.LinkedHashMap;

@Service
public class NotificationService {
    @Autowired
    NotificationRepository notificationRepository;

    @Autowired
    TwilioSmsService twilioSmsService;

    @Autowired
    TwilioWhatsAppService twilioWhatsAppService;

    // Cheat: Loads the patient's saved notification channels from NotificationRepository.
    public Map<String, Object> getPreferences(String patientId) { return notificationRepository.getPreferences(patientId); }

    // Cheat: Saves SMS/WhatsApp/Telegram preferences; delivery itself needs provider credentials later.
    public Map<String, Object> updatePreferences(String patientId, NotificationPreferenceRequestDTO request) {
        return notificationRepository.updatePreferences(patientId, request);
    }

    // Cheat: Reads missed-dose alerts; sending them externally waits for a configured messaging provider.
    public List<Map<String, Object>> getMissedDoseAlerts(String patientId) {
        return notificationRepository.getMissedDoseAlerts(patientId);
    }

    // Cheat: Sends a notification through the selected provider after its credentials and account are configured.
    public Map<String, Object> sendTestNotification(String patientId) {
        throw new IntegrationNotConfiguredException("SMS/WhatsApp/Telegram notification");
    }

    // Cheat: Creates an in-app SMS test record, calls Twilio, then saves SENT or FAILED in notifications.
    public Map<String, Object> sendTestSms(String patientId, String recipientPhone) {
        String message = "EasyCare synthetic test: SMS notifications are connected for this patient profile.";
        Map<String, Object> record = notificationRepository.createTestSmsRecord(patientId, recipientPhone, message);
        String notificationId = String.valueOf(record.get("notificationId"));
        try {
            Map<String, Object> receipt = twilioSmsService.sendSms(recipientPhone, message);
            notificationRepository.updateDeliveryStatus(notificationId, true);
            Map<String, Object> response = new LinkedHashMap<>(record);
            response.put("deliveryStatus", "SENT");
            response.put("twilio", receipt);
            return response;
        } catch (RuntimeException exception) {
            notificationRepository.updateDeliveryStatus(notificationId, false);
            throw exception;
        }
    }

    // Cheat: Saves a synthetic WhatsApp test notification, sends it through Twilio, then records SENT or FAILED.
    public Map<String, Object> sendTestWhatsApp(String patientId, String recipientPhone) {
        String message = "EasyCare synthetic test: WhatsApp notifications are connected for this patient profile.";
        Map<String, Object> record = notificationRepository.createTestWhatsAppRecord(patientId, recipientPhone, message);
        String notificationId = String.valueOf(record.get("notificationId"));
        try {
            Map<String, Object> receipt = twilioWhatsAppService.sendMessage(recipientPhone, message);
            notificationRepository.updateDeliveryStatus(notificationId, true);
            Map<String, Object> response = new LinkedHashMap<>(record);
            response.put("deliveryStatus", "SENT");
            response.put("twilio", receipt);
            return response;
        } catch (RuntimeException exception) {
            notificationRepository.updateDeliveryStatus(notificationId, false);
            throw exception;
        }
    }

    // Cheat: Loads missed-dose caregivers, sends each SMS through Twilio, and records every delivery result.
    public List<Map<String, Object>> sendMissedDoseSms(String patientId, String reminderId) {
        List<Map<String, Object>> recipients = notificationRepository.getMissedDoseSmsRecipients(patientId, reminderId);
        if (recipients.isEmpty()) {
            throw new ResourceNotFoundException("No linked caregiver with a phone number was found for this missed dose");
        }
        List<Map<String, Object>> results = new ArrayList<>();
        for (Map<String, Object> recipient : recipients) {
            String phone = String.valueOf(recipient.get("recipientPhone"));
            String message = "EasyCare reminder: " + recipient.get("medicineName") + " ("
                    + recipient.get("dose") + ") was marked missed at " + recipient.get("scheduledAt")
                    + ". Please check with the patient. This is a reminder, not medical advice.";
            String notificationId = notificationRepository.createMissedDoseSmsRecord(patientId, reminderId,
                    String.valueOf(recipient.get("recipientUserId")), message);
            try {
                Map<String, Object> receipt = twilioSmsService.sendSms(phone, message);
                notificationRepository.updateDeliveryStatus(notificationId, true);
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("notificationId", notificationId);
                result.put("caregiverName", recipient.get("caregiverName"));
                result.put("deliveryStatus", "SENT");
                result.put("twilio", receipt);
                results.add(result);
            } catch (RuntimeException exception) {
                notificationRepository.updateDeliveryStatus(notificationId, false);
                throw exception;
            }
        }
        return results;
    }
}
