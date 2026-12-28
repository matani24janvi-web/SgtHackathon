package com.sgt.easycare.service;

import com.sgt.easycare.dto.SupportPostRequestDTO;
import com.sgt.easycare.repository.SupportCommunityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class SupportCommunityService {
    @Autowired
    SupportCommunityRepository supportCommunityRepository;

    // Cheat: Returns community posts from SupportCommunityRepository if this stretch feature is included in the schema.
    public List<Map<String, Object>> getPosts() { return supportCommunityRepository.getPosts(); }

    // Cheat: Validates a caregiver post and passes it to SupportCommunityRepository.
    public Map<String, Object> addPost(String caregiverId, SupportPostRequestDTO request) {
        return supportCommunityRepository.addPost(caregiverId, request);
    }
}
