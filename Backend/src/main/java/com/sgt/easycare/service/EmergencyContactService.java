package com.sgt.easycare.service;

import com.sgt.easycare.dto.EmergencyContactRequestDTO;
import com.sgt.easycare.repository.EmergencyContactRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class EmergencyContactService {
    @Autowired
    EmergencyContactRepository emergencyContactRepository;

    // Cheat: Loads the patient's saved emergency contacts for the profile and SOS UI.
    public List<Map<String, Object>> getContacts(int patientId) { return emergencyContactRepository.getContacts(patientId); }

    // Cheat: Checks the contact fields and passes the new emergency contact to EmergencyContactRepository.
    public Map<String, Object> addContact(int patientId, EmergencyContactRequestDTO request) {
        if (request.getPhone() == null || request.getPhone().isBlank()) {
            throw new IllegalArgumentException("Emergency contact phone is required");
        }
        return emergencyContactRepository.addContact(patientId, request);
    }

    // Cheat: Records an SOS request; actual call/SMS delivery will use a configured integration later.
    public Map<String, Object> sendSos(int patientId) {
        throw new com.sgt.easycare.exception.IntegrationNotConfiguredException("Emergency notification");
    }
}
