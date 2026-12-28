package com.sgt.easycare.controller;

import com.sgt.easycare.dto.GroupCallRequestDTO;
import com.sgt.easycare.service.CommunicationService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/caregivers")
public class CommunicationController {
    @Autowired
    CommunicationService communicationService;

    // Cheat: Caregiver group-call numbers go to CommunicationService, which asks Twilio to connect them live.
    @PostMapping("/group-calls")
    public ResponseEntity<?> startGroupCall(@Valid @RequestBody GroupCallRequestDTO request) {
        return ResponseEntity.ok(communicationService.startGroupCall(request));
    }
}
