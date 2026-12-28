package com.sgt.easycare.controller;

import com.sgt.easycare.dto.PatientCreateRequestDTO;
import com.sgt.easycare.dto.PatientLoginRequestDTO;
import com.sgt.easycare.dto.PatientUpdateRequestDTO;
import com.sgt.easycare.service.PatientService;
import org.springframework.beans.factory.annotation.Autowired;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients")
public class PatientController {
    @Autowired
    PatientService patientService;

    // Cheat: Patient Login ID and PIN come here, then PatientService verifies them through PatientRepository.
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody PatientLoginRequestDTO request) {
        return ResponseEntity.ok(patientService.login(request));
    }

    // Cheat: Hospital setup sends a new patient profile here; the service will create it and return its login details.
    @PostMapping("/hospital-setup")
    public ResponseEntity<?> createHospitalPatient(@Valid @RequestBody PatientCreateRequestDTO request) {
        return ResponseEntity.ok(patientService.createHospitalPatient(request));
    }

    // Cheat: Patient dashboard asks for one profile by ID; the service will load the patient and related profile details.
    @GetMapping("/{patientId}")
    public ResponseEntity<?> getPatient(@PathVariable String patientId) {
        return ResponseEntity.ok(patientService.getPatient(patientId));
    }

    // Cheat: Patient profile edits come here; the service will validate the changes and update the patient record.
    @PutMapping("/{patientId}")
    public ResponseEntity<?> updatePatient(@PathVariable String patientId,
                                                              @Valid @RequestBody PatientUpdateRequestDTO request) {
        return ResponseEntity.ok(patientService.updatePatient(patientId, request));
    }
}
