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
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class TwilioSmsService {
    private static final Pattern SID_PATTERN = Pattern.compile("\"sid\"\\s*:\\s*\"([^\"]+)\"");
    private static final Pattern ERROR_CODE_PATTERN = Pattern.compile("\"code\"\\s*:\\s*(\\d+)");

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.from-number:}")
    private String fromNumber;

    @Value("${twilio.sms-from-number:}")
    private String smsFromNumber;

    @Value("${twilio.whatsapp-from:}")
    private String whatsappFrom;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    // Cheat: Sends an SMS through Twilio's Messages API using credentials kept in environment-backed config.
    public Map<String, Object> sendSms(String recipientPhone, String message) {
        String sender = isBlank(smsFromNumber) ? fromNumber : smsFromNumber;
        if (isBlank(accountSid) || isBlank(authToken) || isBlank(sender)
                || sender.startsWith("whatsapp:") || ("whatsapp:" + sender).equals(whatsappFrom)) {
            throw new IntegrationNotConfiguredException("Twilio SMS-capable sender (TWILIO_SMS_FROM_NUMBER)");
        }
        String form = "To=" + encode(recipientPhone)
                + "&From=" + encode(sender)
                + "&Body=" + encode(message);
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
                Matcher errorMatcher = ERROR_CODE_PATTERN.matcher(response.body());
                String errorCode = errorMatcher.find() ? errorMatcher.group(1) : "unavailable";
                throw new NotificationDeliveryException("Twilio rejected the SMS request (HTTP "
                        + response.statusCode() + ", Twilio error code " + errorCode + ")");
            }
            Matcher matcher = SID_PATTERN.matcher(response.body());
            String messageSid = matcher.find() ? matcher.group(1) : "accepted";
            return Map.of("provider", "TWILIO", "messageSid", messageSid,
                    "providerHttpStatus", response.statusCode());
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new NotificationDeliveryException("Twilio SMS request was interrupted", exception);
        } catch (IOException exception) {
            throw new NotificationDeliveryException("Could not reach Twilio to send the SMS", exception);
        }
    }

    // Cheat: Checks that all three private Twilio settings exist before any network request is made.
    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    // Cheat: Encodes phone numbers and message text for Twilio's form-urlencoded Messages endpoint.
    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
