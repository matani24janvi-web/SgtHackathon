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

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    // Cheat: Sends a WhatsApp message from the configured Twilio Sandbox sender to one E.164 recipient.
    public Map<String, Object> sendMessage(String recipientPhone, String message) {
        if (isBlank(accountSid) || isBlank(authToken) || isBlank(whatsappFrom)) {
            throw new IntegrationNotConfiguredException(
                    "Twilio WhatsApp settings (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM)");
        }
        if (isBlank(whatsappContentSid)) {
            throw new IntegrationNotConfiguredException(
                    "TWILIO_WHATSAPP_CONTENT_SID (an approved Twilio WhatsApp content template SID)");
        }
        if (!whatsappFrom.startsWith("whatsapp:")) {
            throw new IntegrationNotConfiguredException("TWILIO_WHATSAPP_FROM must start with whatsapp:");
        }

        String form = "To=" + encode("whatsapp:" + recipientPhone)
                + "&From=" + encode(whatsappFrom)
                + "&ContentSid=" + encode(whatsappContentSid);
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
