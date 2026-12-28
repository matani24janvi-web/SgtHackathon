package com.sgt.easycare.controller;

import com.sgt.easycare.dto.EmergencyContactRequestDTO;
import com.sgt.easycare.service.EmergencyContactService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/emergency-contacts")
public class EmergencyContactController {
    @Autowired
    EmergencyContactService emergencyContactService;

    // Cheat: Profile screen requests emergency contacts; the service will return the patient's saved contacts.
    @GetMapping
    public ResponseEntity<?> getContacts(@PathVariable String patientId) {
        return ResponseEntity.ok(emergencyContactService.getContacts(patientId));
    }

    // Cheat: New emergency contact details come here; the service will validate and save the contact.
    @PostMapping
    public ResponseEntity<?> addContact(@PathVariable String patientId,
                                                           @Valid @RequestBody EmergencyContactRequestDTO request) {
        return ResponseEntity.ok(emergencyContactService.addContact(patientId, request));
    }

    // Cheat: Emergency SOS event comes here; the service will record the request and trigger configured alerts.
    @PostMapping("/sos")
    public ResponseEntity<?> sendSos(@PathVariable String patientId) {
        return ResponseEntity.ok(emergencyContactService.sendSos(patientId));
    }
}
