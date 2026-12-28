package com.sgt.easycare.controller;

import com.sgt.easycare.dto.SupportPostRequestDTO;
import com.sgt.easycare.service.SupportCommunityService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/community/posts")
public class SupportCommunityController {
    @Autowired
    SupportCommunityService supportCommunityService;

    // Cheat: Community screen requests posts through SupportCommunityService.
    @GetMapping
    public ResponseEntity<?> getPosts() {
        return ResponseEntity.ok(supportCommunityService.getPosts());
    }

    // Cheat: Caregiver's new post goes through SupportCommunityService to SupportCommunityRepository.
    @PostMapping
    public ResponseEntity<?> addPost(@RequestParam String caregiverId,
                                     @Valid @RequestBody SupportPostRequestDTO request) {
        return ResponseEntity.ok(supportCommunityService.addPost(caregiverId, request));
    }
}
