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
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class TwilioWhatsAppService {
    private static final Pattern SID_PATTERN = Pattern.compile("\"sid\"\\s*:\\s*\"([^\"]+)\"");
    private static final Pattern ERROR_CODE_PATTERN = Pattern.compile("\"code\"\\s*:\\s*(\\d+)");
    private static final Pattern ERROR_MESSAGE_PATTERN = Pattern.compile("\"message\"\\s*:\\s*\"([^\"]+)\"");

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.whatsapp-from:}")
    private String whatsappFrom;

    @Value("${twilio.whatsapp-content-sid:}")
    private String whatsappContentSid;

    @Value("${twilio.whatsapp-media-url:}")
    private String whatsappMediaUrl;

    @Value("${twilio.reminder-content-sid:}")
    private String reminderContentSid;

    @Value("${twilio.reminder-content-variables:}")
    private String reminderContentVariables;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    // Sends a template when configured, otherwise a session message with optional media.
    public Map<String, Object> sendMessage(String recipientPhone, String message) {
        return sendMessage(recipientPhone, message, whatsappMediaUrl);
    }

    public Map<String, Object> sendMessage(String recipientPhone, String message, String mediaUrl) {
        return sendWithContent(recipientPhone, whatsappContentSid, "", message, mediaUrl);
    }

    // Scheduled messages use a dedicated approved template, or a session message within 24 hours.
    public Map<String, Object> sendReminder(String recipientPhone, String message, String time) {
        if (!isBlank(reminderContentSid)) {
            String variables = isBlank(reminderContentVariables) ? ""
                    : reminderContentVariables.replace("{time}", time).replace("{message}", message);
            return sendWithContent(recipientPhone, reminderContentSid, variables);
        }
        return sendWithContent(recipientPhone, "", "", message);
    }

    private Map<String, Object> sendWithContent(String recipientPhone, String contentSid, String variables) {
        if (isBlank(contentSid)) {
            throw new IntegrationNotConfiguredException("TWILIO_WHATSAPP_CONTENT_SID");
        }
        return sendWithContent(recipientPhone, contentSid, variables, "");
    }

    private Map<String, Object> sendWithContent(String recipientPhone, String contentSid, String variables, String body) {
        return sendWithContent(recipientPhone, contentSid, variables, body, "");
    }

    private Map<String, Object> sendWithContent(String recipientPhone, String contentSid, String variables, String body, String mediaUrl) {
        if (isBlank(accountSid) || isBlank(authToken) || isBlank(whatsappFrom)) {
            throw new IntegrationNotConfiguredException(
                    "Twilio WhatsApp settings (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM)");
        }
        if (!whatsappFrom.startsWith("whatsapp:")) {
            throw new IntegrationNotConfiguredException("TWILIO_WHATSAPP_FROM must start with whatsapp:");
        }

        String form = "To=" + encode("whatsapp:" + recipientPhone) + "&From=" + encode(whatsappFrom);
        if (!isBlank(contentSid)) {
            form += "&ContentSid=" + encode(contentSid);
            if (!isBlank(variables)) form += "&ContentVariables=" + encode(variables);
        } else {
            form += "&Body=" + encode(body == null ? "" : body);
            if (!isBlank(mediaUrl)) form += "&MediaUrl=" + encode(mediaUrl.trim());
        }
        String credentials = Base64.getEncoder().encodeToString(
                (accountSid + ":" + authToken).getBytes(StandardCharsets.UTF_8));
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.twilio.com/2010-04-01/Accounts/" + accountSid + "/Messages.json"))
                .timeout(Duration.ofSeconds(20))
                .header("Authorization", "Basic " + credentials)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String code = find(ERROR_CODE_PATTERN, response.body(), "unavailable");
                String detail = find(ERROR_MESSAGE_PATTERN, response.body(), "No detail returned by Twilio");
                throw new NotificationDeliveryException("Twilio rejected the WhatsApp request (HTTP "
                        + response.statusCode() + ", Twilio error code " + code + "): " + detail);
            }
            Map<String, Object> receipt = new LinkedHashMap<>();
            receipt.put("provider", "TWILIO");
            receipt.put("channel", "WHATSAPP");
            receipt.put("messageSid", find(SID_PATTERN, response.body(), "accepted"));
            receipt.put("providerHttpStatus", response.statusCode());
            return receipt;
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new NotificationDeliveryException("Twilio WhatsApp request was interrupted", exception);
        } catch (IOException exception) {
            throw new NotificationDeliveryException("Could not reach Twilio to send the WhatsApp message", exception);
        }
    }

    // Cheat: Finds a simple Twilio JSON value such as the message SID or error code.
    private String find(Pattern pattern, String response, String fallback) {
        Matcher matcher = pattern.matcher(response);
        return matcher.find() ? matcher.group(1) : fallback;
    }

    // Cheat: Checks whether one required Twilio setting is missing.
    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    // Cheat: Encodes the recipient, sender, and message for Twilio's form-urlencoded Messages endpoint.
    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
