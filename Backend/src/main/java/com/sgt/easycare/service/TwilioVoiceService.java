package com.sgt.easycare.service;

import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import com.sgt.easycare.exception.NotificationDeliveryException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class TwilioVoiceService {
    private static final Pattern SID_PATTERN = Pattern.compile("\"sid\"\\s*:\\s*\"([^\"]+)\"");
    private static final Pattern STATUS_PATTERN = Pattern.compile("\"status\"\\s*:\\s*\"([^\"]+)\"");
    private static final Pattern ERROR_CODE_PATTERN = Pattern.compile("\"code\"\\s*:\\s*(\\d+)");
    private static final Pattern ERROR_MESSAGE_PATTERN = Pattern.compile("\"message\"\\s*:\\s*\"([^\"]+)\"");

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.from-number:}")
    private String fromNumber;

    @Value("${twilio.voice-from-number:}")
    private String voiceFromNumber;

    @Value("${twilio.whatsapp-from:}")
    private String whatsappFrom;

    @Value("${twilio.public-base-url:}")
    private String publicBaseUrl;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public String getPublicBaseUrl() {
        if (isBlank(publicBaseUrl) || !publicBaseUrl.startsWith("https://")) {
            throw new IntegrationNotConfiguredException("TWILIO_PUBLIC_BASE_URL (public HTTPS backend URL)");
        }
        return publicBaseUrl.replaceAll("/+$", "");
    }

    public Map<String, Object> startAssistantCall(String phone, String twiml) {
        return createCall(phone, twiml, null);
    }

    public Map<String, Object> startAssistantCallAtUrl(String phone, String url) {
        return createCall(phone, null, url);
    }

    // Cheat: Creates one outbound Twilio call per participant, and TwiML joins all answered calls to one conference.
    public Map<String, Object> startConference(List<String> participantContacts) {
        if (isBlank(accountSid) || isBlank(authToken) || !hasVoiceSender()) {
            throw new IntegrationNotConfiguredException(
                    "Twilio Voice sender (TWILIO_VOICE_FROM_NUMBER must be a voice number or verified caller ID)");
        }

        String conferenceName = "easycare-" + UUID.randomUUID();
        String twiml = "<Response><Say>Please hold while EasyCare connects your call.</Say>"
                + "<Dial><Conference startConferenceOnEnter=\"true\" endConferenceOnExit=\"false\">"
                + conferenceName + "</Conference></Dial></Response>";
        List<Map<String, Object>> calls = new ArrayList<>();
        for (String participantPhone : participantContacts) {
            calls.add(createCall(participantPhone, twiml, null));
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("provider", "TWILIO");
        response.put("conferenceName", conferenceName);
        response.put("participantCount", calls.size());
        response.put("calls", calls);
        response.put("message", "Twilio is calling each participant and will connect answered calls together.");
        return response;
    }

    // Cheat: Sends the generated reminder TwiML directly so Twilio can call the patient and post their answer back.
    public Map<String, Object> startReminderCall(String patientId, String reminderId,
                                                 String recipientPhone, String reminderTwiMl) {
        if (isBlank(publicBaseUrl)) {
            throw new IntegrationNotConfiguredException("TWILIO_PUBLIC_BASE_URL (public HTTPS callback URL)");
        }
        Map<String, Object> call = createCall(recipientPhone, reminderTwiMl, null);
        Map<String, Object> response = new LinkedHashMap<>(call);
        response.put("provider", "TWILIO");
        response.put("patientId", patientId);
        response.put("reminderId", reminderId);
        response.put("deliveryStatus", "CALL_QUEUED");
        return response;
    }

    // Cheat: Gives Twilio the public URL it should POST the recognized reminder answer to after Gather finishes.
    public String getReminderAnswerUrl(String patientId, String reminderId) {
        if (isBlank(publicBaseUrl)) {
            throw new IntegrationNotConfiguredException("TWILIO_PUBLIC_BASE_URL (public HTTPS callback URL)");
        }
        return publicBaseUrl.replaceAll("/+$", "") + "/api/twilio/voice/reminders/"
                + patientId + "/" + reminderId + "/answer";
    }

    // Cheat: Sends one participant call request to Twilio and returns its call SID and current status.
    private Map<String, Object> createCall(String participantPhone, String twiml, String callbackUrl) {
        if (isBlank(accountSid) || isBlank(authToken) || !hasVoiceSender()) {
            throw new IntegrationNotConfiguredException("Twilio Voice sender (TWILIO_VOICE_FROM_NUMBER)");
        }
        String form = "To=" + encode(participantPhone)
                + "&From=" + encode(isBlank(voiceFromNumber) ? fromNumber : voiceFromNumber);
        if (twiml != null) {
            form += "&Twiml=" + encode(twiml);
        } else {
            form += "&Url=" + encode(callbackUrl) + "&Method=POST";
        }
        String credentials = Base64.getEncoder().encodeToString(
                (accountSid + ":" + authToken).getBytes(StandardCharsets.UTF_8));
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.twilio.com/2010-04-01/Accounts/" + accountSid + "/Calls.json"))
                .timeout(Duration.ofSeconds(20))
                .header("Authorization", "Basic " + credentials)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();
        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String errorCode = find(ERROR_CODE_PATTERN, response.body(), "unavailable");
                String errorMessage = find(ERROR_MESSAGE_PATTERN, response.body(), "No detail returned by Twilio");
                throw new NotificationDeliveryException(
                        "Twilio rejected the voice call request (HTTP " + response.statusCode()
                                + ", Twilio error code " + errorCode + "): " + errorMessage);
            }
            return Map.of("callSid", find(SID_PATTERN, response.body(), "accepted"),
                    "status", find(STATUS_PATTERN, response.body(), "queued"));
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new NotificationDeliveryException("Twilio voice call request was interrupted", exception);
        } catch (IOException exception) {
            throw new NotificationDeliveryException("Could not reach Twilio to start the voice call", exception);
        }
    }

    // Cheat: Finds the requested simple text value in Twilio's Call API JSON response.
    private String find(Pattern pattern, String response, String fallback) {
        Matcher matcher = pattern.matcher(response);
        return matcher.find() ? matcher.group(1) : fallback;
    }

    // Cheat: Checks that Twilio account credentials and the configured caller number are present.
    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private boolean hasVoiceSender() {
        String sender = isBlank(voiceFromNumber) ? fromNumber : voiceFromNumber;
        return !isBlank(sender) && !sender.startsWith("whatsapp:")
                && (!isBlank(voiceFromNumber) || !("whatsapp:" + sender).equals(whatsappFrom));
    }

    // Cheat: Encodes each call field so phone numbers and TwiML can be sent in the form body.
    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
