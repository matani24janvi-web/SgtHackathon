package com.sgt.easycare.service;

import com.sgt.easycare.dto.CaregiverLoginRequestDTO;
import com.sgt.easycare.dto.CaregiverPatientCreateRequestDTO;
import com.sgt.easycare.dto.CaregiverRegisterRequestDTO;
import com.sgt.easycare.dto.ConsentUpdateRequestDTO;
import com.sgt.easycare.repository.CaregiverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class CaregiverService {
    @Autowired
    CaregiverRepository caregiverRepository;

    // Cheat: Sends validated registration details to CaregiverRepository; password hashing is added with the auth schema.
    public Map<String, Object> register(CaregiverRegisterRequestDTO request) {
        return caregiverRepository.register(request);
    }

    // Cheat: Sends caregiver credentials to CaregiverRepository for verification once the auth schema is ready.
    public Map<String, Object> login(CaregiverLoginRequestDTO request) {
        return caregiverRepository.login(request);
    }

    // Cheat: Checks patient age and forwards the caregiver-owned profile to CaregiverRepository.
    public Map<String, Object> createPatient(int caregiverId, CaregiverPatientCreateRequestDTO request) {
        if (request.getAge() == null || request.getAge() < 1 || request.getAge() > 120) {
            throw new IllegalArgumentException("Patient age must be between 1 and 120");
        }
        return caregiverRepository.createPatient(caregiverId, request);
    }

    // Cheat: Requests only the caregiver's linked patients from CaregiverRepository.
    public List<Map<String, Object>> getPatients(int caregiverId) {
        return caregiverRepository.getPatients(caregiverId);
    }

    // Cheat: Forwards consent grant/revoke data to CaregiverRepository for a patient/caregiver link update.
    public Map<String, Object> updateConsent(int caregiverId, int patientId, ConsentUpdateRequestDTO request) {
        return caregiverRepository.updateConsent(caregiverId, patientId, request);
    }
}
