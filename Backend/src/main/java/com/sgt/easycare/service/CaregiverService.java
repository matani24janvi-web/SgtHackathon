package com.sgt.easycare.service;

import com.sgt.easycare.dto.CaregiverLoginRequestDTO;
import com.sgt.easycare.dto.CaregiverPatientCreateRequestDTO;
import com.sgt.easycare.dto.CaregiverRegisterRequestDTO;
import com.sgt.easycare.dto.ConsentUpdateRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import com.sgt.easycare.repository.CaregiverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class CaregiverService {
    @Autowired
    CaregiverRepository caregiverRepository;

    // Cheat: Validates caregiver registration, hashes the password, then asks the repository to insert the user.
    public Map<String, Object> register(CaregiverRegisterRequestDTO request) {
        return caregiverRepository.register(request.getName(), request.getEmail(), request.getPhoneNumber(),
                PasswordHasher.hash(request.getPassword()));
    }

    // Cheat: Finds the caregiver account, checks its password hash, and returns safe account fields.
    public Map<String, Object> login(CaregiverLoginRequestDTO request) {
        Map<String, Object> account = caregiverRepository.loginAccount(request.getEmail());
        if (account == null || !PasswordHasher.matches(request.getPassword(), (String) account.get("password_hash"))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect");
        }
        account.remove("password_hash");
        return account;
    }

    // Cheat: Passes the caregiver UUID and new patient details to the repository to save and link both records.
    public Map<String, Object> createPatient(String caregiverId, CaregiverPatientCreateRequestDTO request) {
        boolean hasEmail = request.getEmail() != null && !request.getEmail().isBlank();
        boolean hasPassword = request.getPassword() != null && !request.getPassword().isBlank();
        if (hasEmail != hasPassword) throw new IllegalArgumentException("Provide both patient email and password");
        return caregiverRepository.createPatient(caregiverId, request,
                hasPassword ? PasswordHasher.hash(request.getPassword()) : null);
    }

    // Cheat: Requests this caregiver's linked patient profiles from caregiver_patients and patients.
    public List<Map<String, Object>> getPatients(String caregiverId) {
        return caregiverRepository.getPatients(caregiverId);
    }

    // Cheat: Converts consent fields into a VIEW/MANAGE link or link removal in caregiver_patients.
    public Map<String, Object> updateConsent(String caregiverId, String patientId, ConsentUpdateRequestDTO request) {
        Map<String, Object> patient = caregiverRepository.getPatients(caregiverId).stream()
                .filter(item -> patientId.equals(item.get("patientId"))).findFirst().orElse(null);
        if (Boolean.FALSE.equals(request.getConsentGranted()) && patient == null) {
            throw new ResourceNotFoundException("Caregiver-patient link not found");
        }
        return caregiverRepository.updateConsent(caregiverId, patientId, request);
    }
}
