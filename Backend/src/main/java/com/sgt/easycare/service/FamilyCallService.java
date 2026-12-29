package com.sgt.easycare.service;

import com.sgt.easycare.repository.ReminderDispatchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class FamilyCallService {
    private final ReminderDispatchRepository contacts;
    private final TwilioVoiceService voice;
    private final AiVoiceService aiVoice;
    @Value("${easycare.reminders.patient-id:}") private String demoPatient;
    @Value("${easycare.reminders.recipient-phone:}") private String demoPhone;
    @Value("${easycare.reminders.family-phone:}") private String demoFamily;

    public FamilyCallService(ReminderDispatchRepository contacts, TwilioVoiceService voice) {
        this(contacts, voice, null);
    }

    @Autowired
    public FamilyCallService(ReminderDispatchRepository contacts, TwilioVoiceService voice, AiVoiceService aiVoice) {
        this.contacts = contacts;
        this.voice = voice;
        this.aiVoice = aiVoice;
    }

    // An explicit button press places a Bolna AI call when configured, or falls back to Twilio conference.
    public Map<String, Object> call(String patientId, String enteredFamilyPhone) {
        if (aiVoice != null && aiVoice.isBolnaConfigured()) {
            String target = enteredFamilyPhone != null && !enteredFamilyPhone.isBlank()
                    ? enteredFamilyPhone.trim()
                    : !demoFamily.isBlank() ? demoFamily
                    : !demoPhone.isBlank() ? demoPhone
                    : aiVoice.getAllowedPhone();
            if (!ScheduledReminderService.validPhone(target)) {
                try {
                    target = contacts.familyPhone(patientId);
                } catch (Exception ignored) {
                }
            }
            if (!ScheduledReminderService.validPhone(target)) {
                throw new IllegalArgumentException("Enter a valid phone number in international format (e.g. +919322154803).");
            }
            return aiVoice.startBolnaCall(
                    new AiVoiceService.CallContextRequest(patientId, null, null, null,
                            "Family check-in call from EasyCare.", target),
                    null, null);
        }

        String patient = patientId.equals(demoPatient) && !demoPhone.isBlank()
                ? demoPhone : contacts.patientPhone(patientId);
        String family = enteredFamilyPhone != null && !enteredFamilyPhone.isBlank() ? enteredFamilyPhone.trim()
                : patientId.equals(demoPatient) && !demoFamily.isBlank() ? demoFamily : contacts.familyPhone(patientId);
        if (!ScheduledReminderService.validPhone(patient)) {
            throw new IllegalArgumentException("A valid patient phone number is required for the Twilio call.");
        }
        if (!ScheduledReminderService.validPhone(family)) {
            throw new IllegalArgumentException("Enter a real family phone number in international format.");
        }
        if (patient.equals(family)) throw new IllegalArgumentException("Patient and family numbers must differ.");
        return voice.startConference(List.of(patient, family));
    }
}
