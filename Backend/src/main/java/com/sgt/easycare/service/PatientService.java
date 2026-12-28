package com.sgt.easycare.service;

import com.sgt.easycare.dto.PatientCreateRequestDTO;
import com.sgt.easycare.dto.PatientUpdateRequestDTO;
import com.sgt.easycare.dto.PatientLoginRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import com.sgt.easycare.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@Service
public class PatientService {
    @Autowired
    PatientRepository patientRepository;

    // Cheat: Loads the patient's account by email, verifies its saved hash, and removes that hash from the response.
    public Map<String, Object> login(PatientLoginRequestDTO request) {
        Map<String, Object> account = patientRepository.loginAccount(request.getEmail());
        if (account == null || !PasswordHasher.matches(request.getPassword(), (String) account.get("password_hash"))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect");
        }
        account.remove("password_hash");
        return account;
    }

    // Cheat: Hashes the new patient's password before PatientRepository inserts the account and profile.
    public Map<String, Object> createHospitalPatient(PatientCreateRequestDTO request) {
        return patientRepository.createHospitalPatient(request, PasswordHasher.hash(request.getPassword()));
    }

    // Cheat: Sends the requested patient ID to PatientRepository and reports a missing profile clearly.
    public Map<String, Object> getPatient(String patientId) {
        Map<String, Object> patient = patientRepository.findById(patientId);
        if (patient == null) throw new ResourceNotFoundException("Patient not found");
        return patient;
    }

    // Cheat: Checks the patient ID and passes edited profile fields to PatientRepository for SQL update.
    public Map<String, Object> updatePatient(String patientId, PatientUpdateRequestDTO request) {
        Map<String, Object> updated = patientRepository.update(patientId, request);
        if (updated == null) throw new ResourceNotFoundException("Patient not found");
        return updated;
    }
}
