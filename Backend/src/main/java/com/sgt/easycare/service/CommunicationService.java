package com.sgt.easycare.service;

import com.sgt.easycare.dto.GroupCallRequestDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class CommunicationService {

    @Autowired
    TwilioVoiceService twilioVoiceService;

    // Cheat: Validated participant phone numbers go to TwilioVoiceService, which calls everyone into one live conference.
    public Map<String, Object> startGroupCall(GroupCallRequestDTO request) {
        return twilioVoiceService.startConference(request.getParticipantContacts());
    }
}
