package com.sgt.easycare.controller;

import com.sgt.easycare.service.FamilyVoiceService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/family-voice")
public class FamilyVoiceController {
    private final FamilyVoiceService service;

    public FamilyVoiceController(FamilyVoiceService service) {
        this.service = service;
    }

    // Cheat: The patient dashboard fetches the caregiver's saved recording from the service.
    @GetMapping
    public Map<String, String> getVoice(@PathVariable String patientId) {
        return service.get(patientId);
    }

    // Cheat: A caregiver's recording is validated and stored for this patient by the service.
    @PutMapping
    public Map<String, String> saveVoice(@PathVariable String patientId, @RequestBody Map<String, String> body) {
        return service.save(patientId, body.get("clip"));
    }
}
