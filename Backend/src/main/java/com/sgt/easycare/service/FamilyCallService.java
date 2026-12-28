package com.sgt.easycare.service;

import com.sgt.easycare.repository.ReminderDispatchRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class FamilyCallService {
    private final ReminderDispatchRepository contacts;
    private final TwilioVoiceService voice;
    @Value("${easycare.reminders.patient-id:}") private String demoPatient;
    @Value("${easycare.reminders.recipient-phone:}") private String demoPhone;
    @Value("${easycare.reminders.family-phone:}") private String demoFamily;

    public FamilyCallService(ReminderDispatchRepository contacts, TwilioVoiceService voice) {
        this.contacts = contacts;
        this.voice = voice;
    }

    // An explicit button press calls the patient and family into one Twilio conference.
    public Map<String, Object> call(String patientId, String enteredFamilyPhone) {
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
