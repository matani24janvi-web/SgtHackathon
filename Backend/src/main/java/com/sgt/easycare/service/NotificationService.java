package com.sgt.easycare.service;

import com.sgt.easycare.dto.NotificationPreferenceRequestDTO;
import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import com.sgt.easycare.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class NotificationService {
    @Autowired
    NotificationRepository notificationRepository;

    // Cheat: Loads the patient's saved notification channels from NotificationRepository.
    public Map<String, Object> getPreferences(int patientId) { return notificationRepository.getPreferences(patientId); }

    // Cheat: Saves SMS/WhatsApp/Telegram preferences; delivery itself needs provider credentials later.
    public Map<String, Object> updatePreferences(int patientId, NotificationPreferenceRequestDTO request) {
        return notificationRepository.updatePreferences(patientId, request);
    }

    // Cheat: Reads missed-dose alerts; sending them externally waits for a configured messaging provider.
    public Map<String, Object> getMissedDoseAlerts(int patientId) {
        return notificationRepository.getMissedDoseAlerts(patientId);
    }

    // Cheat: Sends a notification through the selected provider after its credentials and account are configured.
    public Map<String, Object> sendTestNotification(int patientId) {
        throw new IntegrationNotConfiguredException("SMS/WhatsApp/Telegram notification");
    }
}
