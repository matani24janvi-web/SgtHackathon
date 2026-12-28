package com.sgt.easycare.service;

import com.sgt.easycare.dto.GroupCallRequestDTO;
import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class CommunicationService {

    // Cheat: Starts a caregiver group call through a chosen calling provider after provider setup.
    public Map<String, Object> startGroupCall(GroupCallRequestDTO request) {
        throw new IntegrationNotConfiguredException("Group calling provider");
    }
}
