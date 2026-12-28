package com.sgt.easycare.controller;

import com.sgt.easycare.service.FamilyCallService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients/{patientId}/family-call")
public class FamilyCallController {
    private final FamilyCallService calls;
    public FamilyCallController(FamilyCallService calls) { this.calls = calls; }
    public record FamilyCallRequest(String familyPhone) {}

    @PostMapping
    public ResponseEntity<?> call(@PathVariable String patientId, @RequestBody(required = false) FamilyCallRequest request) {
        return ResponseEntity.accepted().body(calls.call(patientId, request == null ? null : request.familyPhone()));
    }
}
