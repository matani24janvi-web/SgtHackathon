package com.sgt.easycare.controller;

import com.sgt.easycare.dto.CaregiverLoginRequestDTO;
import com.sgt.easycare.dto.CaregiverPatientCreateRequestDTO;
import com.sgt.easycare.dto.CaregiverRegisterRequestDTO;
import com.sgt.easycare.dto.ConsentUpdateRequestDTO;
import com.sgt.easycare.service.CaregiverService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/caregivers")
public class CaregiverController {
    @Autowired
    CaregiverService caregiverService;

    // Cheat: Caregiver registration data comes here; the service will create the caregiver account.
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody CaregiverRegisterRequestDTO request) {
        return ResponseEntity.ok(caregiverService.register(request));
    }

    // Cheat: Caregiver credentials come here; the service will verify them and return an authenticated result.
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody CaregiverLoginRequestDTO request) {
        return ResponseEntity.ok(caregiverService.login(request));
    }

    // Cheat: A caregiver's new patient profile comes here; the service will create and link the patient.
    @PostMapping("/{caregiverId}/patients")
    public ResponseEntity<?> createPatient(@PathVariable String caregiverId,
                                                              @Valid @RequestBody CaregiverPatientCreateRequestDTO request) {
        return ResponseEntity.ok(caregiverService.createPatient(caregiverId, request));
    }

    // Cheat: Caregiver dashboard asks for linked patients; the service will return consented patient profiles.
    @GetMapping("/{caregiverId}/patients")
    public ResponseEntity<?> getPatients(@PathVariable String caregiverId) {
        return ResponseEntity.ok(caregiverService.getPatients(caregiverId));
    }

    // Cheat: Consent changes come here; the service will grant or revoke caregiver access for this patient.
    @PutMapping("/{caregiverId}/patients/{patientId}/consent")
    public ResponseEntity<?> updateConsent(@PathVariable String caregiverId,
                                                              @PathVariable String patientId,
                                                              @Valid @RequestBody ConsentUpdateRequestDTO request) {
        return ResponseEntity.ok(caregiverService.updateConsent(caregiverId, patientId, request));
    }
}
