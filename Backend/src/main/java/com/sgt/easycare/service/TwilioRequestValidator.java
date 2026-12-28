package com.sgt.easycare.service;

import com.sgt.easycare.exception.AccessDeniedException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;
import java.util.Map;
import java.util.TreeMap;

@Component
public class TwilioRequestValidator {
    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.public-base-url:}")
    private String publicBaseUrl;

    // Cheat: Verifies Twilio's signature before a public voice callback can read a reminder or record a dose action.
    public void validateOrThrow(HttpServletRequest request) {
        String providedSignature = request.getHeader("X-Twilio-Signature");
        if (isBlank(authToken) || isBlank(publicBaseUrl) || isBlank(providedSignature)
                || !MessageDigest.isEqual(providedSignature.getBytes(StandardCharsets.US_ASCII),
                calculateSignature(request).getBytes(StandardCharsets.US_ASCII))) {
            throw new AccessDeniedException("Twilio callback signature is missing or invalid");
        }
    }

    // Cheat: Recreates Twilio's HMAC signature from the configured public URL and sorted POST form parameters.
    private String calculateSignature(HttpServletRequest request) {
        try {
            String url = publicBaseUrl.replaceAll("/+$", "") + request.getRequestURI();
            if (request.getQueryString() != null && !request.getQueryString().isBlank()) {
                url += "?" + request.getQueryString();
            }
            StringBuilder data = new StringBuilder(url);
            Map<String, String[]> sortedParameters = new TreeMap<>(request.getParameterMap());
            for (Map.Entry<String, String[]> entry : sortedParameters.entrySet()) {
                data.append(entry.getKey());
                String[] values = entry.getValue();
                if (values != null) {
                    Arrays.sort(values);
                    for (String value : values) data.append(value);
                }
            }
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(authToken.getBytes(StandardCharsets.UTF_8), "HmacSHA1"));
            return Base64.getEncoder().encodeToString(mac.doFinal(data.toString().getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new AccessDeniedException("Could not validate the Twilio callback signature");
        }
    }

    // Cheat: Rejects missing private callback settings instead of allowing an unverified request to update a dose.
    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
