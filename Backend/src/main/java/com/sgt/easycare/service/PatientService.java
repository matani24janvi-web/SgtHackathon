package com.sgt.easycare.service;

import com.sgt.easycare.dto.PatientCreateRequestDTO;
import com.sgt.easycare.dto.PatientUpdateRequestDTO;
import com.sgt.easycare.dto.PatientLoginRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import com.sgt.easycare.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class PatientService {
    @Autowired
    PatientRepository patientRepository;

    // Cheat: Passes the patient login ID and PIN to PatientRepository for credential verification.
    public Map<String, Object> login(PatientLoginRequestDTO request) {
        return patientRepository.login(request);
    }

    // Cheat: Checks hospital profile basics, then sends the profile fields to PatientRepository for SQL insert.
    public Map<String, Object> createHospitalPatient(PatientCreateRequestDTO request) {
        if (request.getAge() == null || request.getAge() < 1 || request.getAge() > 120) {
            throw new IllegalArgumentException("Age must be between 1 and 120");
        }
        return patientRepository.createHospitalPatient(request);
    }

    // Cheat: Sends the requested patient ID to PatientRepository and reports a missing profile clearly.
    public Map<String, Object> getPatient(int patientId) {
        Map<String, Object> patient = patientRepository.findById(patientId);
        if (patient == null) throw new ResourceNotFoundException("Patient not found");
        return patient;
    }

    // Cheat: Checks the patient ID and passes edited profile fields to PatientRepository for SQL update.
    public Map<String, Object> updatePatient(int patientId, PatientUpdateRequestDTO request) {
        if (patientId <= 0) throw new IllegalArgumentException("Patient ID must be positive");
        return patientRepository.update(patientId, request);
    }
}
