package com.sgt.easycare.service;

import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiVoiceServiceTest {
    private final TwilioVoiceService voice = mock(TwilioVoiceService.class);
    private final AiVoiceService assistant = new AiVoiceService(voice, new ObjectMapper());

    @Test
    void disabledByDefaultAndDoesNotPlaceCalls() {
        assertThrows(IntegrationNotConfiguredException.class, () -> assistant.start("key", "Test reminder"));
        verifyNoInteractions(voice);
    }

    @Test
    void unknownSessionEndsWithoutCallingProvider() {
        assertTrue(assistant.turn("unknown", null, "hello").contains("<Hangup/>"));
        verifyNoInteractions(voice);
    }
}
