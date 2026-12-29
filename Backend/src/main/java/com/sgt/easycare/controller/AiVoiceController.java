package com.sgt.easycare.controller;

import com.sgt.easycare.service.AiVoiceService;
import com.sgt.easycare.service.GeminiSummaryService;
import com.sgt.easycare.service.TwilioRequestValidator;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@RestController
public class AiVoiceController {
    private final AiVoiceService assistant;
    private final TwilioRequestValidator validator;
    private final GeminiSummaryService gemini;
    private final HttpClient ttsHttp = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(6)).build();

    @Autowired
    public AiVoiceController(AiVoiceService assistant, TwilioRequestValidator validator, GeminiSummaryService gemini) {
        this.assistant = assistant;
        this.validator = validator;
        this.gemini = gemini;
    }

    public AiVoiceController(AiVoiceService assistant, TwilioRequestValidator validator) {
        this(assistant, validator, null);
    }

    public record TranslateRequest(String text, String lang) {}

    @PostMapping("/api/summaries/translate")
    public ResponseEntity<Map<String, Object>> translate(@RequestBody TranslateRequest request) {
        String translated = gemini != null && request != null
                ? gemini.translateText(request.text(), request.lang())
                : (request != null ? request.text() : "");
        return ResponseEntity.ok(Map.of("translatedText", translated));
    }

    @GetMapping(value = "/api/tts", produces = "audio/mpeg")
    public ResponseEntity<byte[]> tts(@RequestParam("text") String text,
                                      @RequestParam(value = "lang", defaultValue = "hi") String lang) {
        try {
            String tl = "mr".equalsIgnoreCase(lang) ? "mr" : "hi".equalsIgnoreCase(lang) ? "hi" : "en";
            String clipped = text == null ? "" : text.substring(0, Math.min(text.length(), 200));
            String url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + tl
                    + "&q=" + URLEncoder.encode(clipped, StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(8))
                    .header("User-Agent", "Mozilla/5.0")
                    .GET().build();
            HttpResponse<byte[]> res = ttsHttp.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (res.statusCode() == 200 && res.body().length > 0) {
                return ResponseEntity.ok().contentType(MediaType.parseMediaType("audio/mpeg")).body(res.body());
            }
        } catch (Exception ignored) {
        }
        return ResponseEntity.noContent().build();
    }

    public record CallRequest(String patientId, String patientName, String reportSummary,
                              List<String> reminders, String message, String phone) {}

    public record SpeechTurnRequest(String speech) {}

    // Twilio outbound AI voice call
    @PostMapping("/api/ai-voice/calls")
    public ResponseEntity<Map<String, Object>> call(@RequestHeader(value = "X-EasyCare-Call-Key", required = false) String key,
                                                    @RequestBody CallRequest request) {
        return ResponseEntity.accepted().body(assistant.startTwilioCall(key,
                new AiVoiceService.CallContextRequest(request.patientId(), request.patientName(),
                        request.reportSummary(), request.reminders(), request.message(), request.phone())));
    }

    // Bolna AI phone call alternative (India +91 supported with $5 free trial credits)
    @PostMapping("/api/ai-voice/bolna/calls")
    public ResponseEntity<Map<String, Object>> bolnaCall(
            @RequestHeader(value = "X-Bolna-Api-Key", required = false) String bolnaKey,
            @RequestHeader(value = "X-Bolna-Agent-Id", required = false) String agentId,
            @RequestBody CallRequest request) {
        return ResponseEntity.accepted().body(assistant.startBolnaCall(
                new AiVoiceService.CallContextRequest(request.patientId(), request.patientName(),
                        request.reportSummary(), request.reminders(), request.message(), request.phone()),
                bolnaKey, agentId));
    }

    @GetMapping("/api/ai-voice/bolna/calls/{executionId}")
    public ResponseEntity<Map<String, Object>> bolnaCallStatus(
            @RequestHeader(value = "X-Bolna-Api-Key", required = false) String bolnaKey,
            @PathVariable String executionId) {
        return ResponseEntity.ok(assistant.getBolnaCallOutput(executionId, bolnaKey));
    }

    // Bland AI phone call alternative (no Twilio required)
    @PostMapping("/api/ai-voice/bland/calls")
    public ResponseEntity<Map<String, Object>> blandCall(
            @RequestHeader(value = "X-Bland-Api-Key", required = false) String blandKey,
            @RequestBody CallRequest request) {
        return ResponseEntity.accepted().body(assistant.startBlandCall(
                new AiVoiceService.CallContextRequest(request.patientId(), request.patientName(),
                        request.reportSummary(), request.reminders(), request.message(), request.phone()),
                blandKey));
    }

    @GetMapping("/api/ai-voice/bland/calls/{callId}")
    public ResponseEntity<Map<String, Object>> blandCallStatus(
            @RequestHeader(value = "X-Bland-Api-Key", required = false) String blandKey,
            @PathVariable String callId) {
        return ResponseEntity.ok(assistant.getBlandCallOutput(callId, blandKey));
    }

    // Free in-app AI voice call (Browser Web Speech API + Gemini)
    @PostMapping("/api/ai-voice/sessions")
    public ResponseEntity<Map<String, Object>> startBrowserSession(@RequestBody(required = false) CallRequest request) {
        AiVoiceService.CallContextRequest ctx = request == null ? null : new AiVoiceService.CallContextRequest(
                request.patientId(), request.patientName(), request.reportSummary(),
                request.reminders(), request.message(), request.phone());
        return ResponseEntity.ok(assistant.startBrowserCall(ctx));
    }

    @PostMapping("/api/ai-voice/sessions/{id}/turn")
    public ResponseEntity<Map<String, Object>> browserTurn(@PathVariable String id,
                                                           @RequestBody SpeechTurnRequest request) {
        return ResponseEntity.ok(assistant.browserTurn(id, request != null ? request.speech() : ""));
    }

    @PostMapping("/api/ai-voice/sessions/{id}/end")
    public ResponseEntity<Map<String, Object>> endBrowserSession(@PathVariable String id) {
        return ResponseEntity.ok(assistant.endBrowserCall(id));
    }

    @GetMapping("/api/ai-voice/sessions/{id}")
    public ResponseEntity<Map<String, Object>> getSession(@PathVariable String id) {
        return ResponseEntity.ok(assistant.getSession(id));
    }

    // Twilio webhook callbacks
    @PostMapping(value = "/api/twilio/voice/assistant/{id}/start", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> start(@PathVariable String id, HttpServletRequest request) {
        validator.validateOrThrow(request);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_XML).body(assistant.startTwiml(id));
    }

    @PostMapping(value = "/api/twilio/voice/assistant/{id}/turn", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> turn(@PathVariable String id,
                                       @RequestParam(name = "Digits", required = false) String digits,
                                       @RequestParam(name = "SpeechResult", required = false) String speech,
                                       HttpServletRequest request) {
        validator.validateOrThrow(request);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_XML).body(assistant.turn(id, digits, speech));
    }
}
