package com.sgt.easycare.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {

    // Cheat: Turns schema-pending repository errors into a clear 503 response for the UI/Postman.
    @ExceptionHandler(SchemaIntegrationPendingException.class)
    public ResponseEntity<Map<String, String>> handleSchemaPending(SchemaIntegrationPendingException exception) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("message", exception.getMessage()));
    }

    // Cheat: Turns missing patient/report/etc. records into a consistent 404 API response.
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(ResourceNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", exception.getMessage()));
    }

    // Cheat: Turns ownership or consent failures into a consistent 403 API response.
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, String>> handleAccessDenied(AccessDeniedException exception) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", exception.getMessage()));
    }

    // Cheat: Turns unconfigured AI, OCR, and notification providers into a clear 503 response.
    @ExceptionHandler(IntegrationNotConfiguredException.class)
    public ResponseEntity<Map<String, String>> handleIntegrationPending(IntegrationNotConfiguredException exception) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("message", exception.getMessage()));
    }

    // Cheat: Returns a gateway error when Twilio rejects a request or cannot be reached.
    @ExceptionHandler(NotificationDeliveryException.class)
    public ResponseEntity<Map<String, String>> handleNotificationDelivery(NotificationDeliveryException exception) {
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                .body(Map.of("message", exception.getMessage()));
    }

    // Cheat: Turns service-level input checks into a readable 400 response.
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
    }

    // Cheat: Returns readable messages when request DTO validation rejects a field.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .findFirst()
                .orElse("Request data is invalid");
        return ResponseEntity.badRequest().body(Map.of("message", message));
    }
}
