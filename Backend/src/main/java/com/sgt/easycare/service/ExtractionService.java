package com.sgt.easycare.service;

import com.sgt.easycare.dto.ExtractionConfirmRequestDTO;
import com.sgt.easycare.dto.ExtractedFieldDTO;
import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import com.sgt.easycare.exception.ResourceNotFoundException;
import com.sgt.easycare.repository.ExtractionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ExtractionService {
    @Autowired
    ExtractionRepository extractionRepository;

    @Autowired(required = false)
    ObjectMapper json;

    @Value("${gemini.api-key:}")
    private String geminiKey;

    @Value("${gemini.model:gemini-3.5-flash-lite}")
    private String model;

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    // Scans an uploaded PDF or image using Gemini Vision and returns structured labs/medicines for human review.
    public Map<String, Object> scanUploadedFile(MultipartFile file, String docType) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a non-empty PDF or image file.");
        }
        if (geminiKey == null || geminiKey.isBlank()) {
            throw new IntegrationNotConfiguredException("GEMINI_API_KEY");
        }
        ObjectMapper mapper = json != null ? json : new ObjectMapper();
        try {
            byte[] bytes = file.getBytes();
            String mimeType = file.getContentType();
            if (mimeType == null || mimeType.isBlank()) {
                String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
                mimeType = name.endsWith(".pdf") ? "application/pdf"
                        : name.endsWith(".png") ? "image/png" : "image/jpeg";
            }
            String base64 = Base64.getEncoder().encodeToString(bytes);
            boolean isPrescription = docType != null && docType.toLowerCase().contains("prescription");

            String prompt = "Extract medical values from this " + (isPrescription ? "prescription" : "lab report")
                    + " document into strict JSON. Do not guess unreadable or blurry values; if uncertain, set confidence below 0.7 and describe the uncertainty in issue. "
                    + "For labs, extract: name, value, unit, refRange, confidence (0..1), issue. "
                    + "For medicines, extract: name, dosage, time (e.g. 08:00 AM), slot (Morning/Afternoon/Evening/Night), instruction, confidence (0..1), issue. "
                    + "Also provide a brief note summarizing readability.";

            Map<String, Object> schema = Map.of(
                    "type", "OBJECT",
                    "properties", Map.of(
                            "note", Map.of("type", "STRING"),
                            "isBlurry", Map.of("type", "BOOLEAN"),
                            "labs", Map.of("type", "ARRAY", "items", Map.of(
                                    "type", "OBJECT",
                                    "properties", Map.of(
                                            "name", Map.of("type", "STRING"),
                                            "value", Map.of("type", "STRING"),
                                            "unit", Map.of("type", "STRING"),
                                            "refRange", Map.of("type", "STRING"),
                                            "confidence", Map.of("type", "NUMBER"),
                                            "issue", Map.of("type", "STRING")
                                    ),
                                    "required", List.of("name", "value", "confidence")
                            )),
                            "medicines", Map.of("type", "ARRAY", "items", Map.of(
                                    "type", "OBJECT",
                                    "properties", Map.of(
                                            "name", Map.of("type", "STRING"),
                                            "dosage", Map.of("type", "STRING"),
                                            "time", Map.of("type", "STRING"),
                                            "slot", Map.of("type", "STRING"),
                                            "instruction", Map.of("type", "STRING"),
                                            "confidence", Map.of("type", "NUMBER"),
                                            "issue", Map.of("type", "STRING")
                                    ),
                                    "required", List.of("name", "dosage", "confidence")
                            ))
                    ),
                    "required", List.of("note", "isBlurry", "labs", "medicines")
            );

            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of(
                            "parts", List.of(
                                    Map.of("inlineData", Map.of("mimeType", mimeType, "data", base64)),
                                    Map.of("text", prompt)
                            )
                    )),
                    "generationConfig", Map.of(
                            "responseMimeType", "application/json",
                            "responseSchema", schema
                    )
            );

            String activeModel = (model != null && model.matches("[a-zA-Z0-9._-]+")) ? model : "gemini-3.5-flash-lite";
            HttpRequest request = HttpRequest.newBuilder(URI.create(
                            "https://generativelanguage.googleapis.com/v1beta/models/" + activeModel + ":generateContent"))
                    .timeout(Duration.ofSeconds(35))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", geminiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new IllegalStateException("Gemini OCR failed (HTTP " + response.statusCode() + ")");
            }
            String text = mapper.readTree(response.body()).path("candidates").path(0)
                    .path("content").path("parts").path(0).path("text").asText().trim();
            JsonNode parsed = mapper.readTree(text);

            List<Map<String, Object>> labs = new ArrayList<>();
            int idx = 1;
            for (JsonNode l : parsed.path("labs")) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", "ocr-lab-" + (idx++));
                item.put("name", l.path("name").asText(""));
                item.put("value", l.path("value").asText(""));
                item.put("unit", l.path("unit").asText(""));
                item.put("refRange", l.path("refRange").asText(""));
                item.put("confidence", l.path("confidence").asDouble(0.85));
                item.put("issue", l.path("issue").asText(""));
                labs.add(item);
            }

            List<Map<String, Object>> meds = new ArrayList<>();
            idx = 1;
            for (JsonNode m : parsed.path("medicines")) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", "ocr-med-" + (idx++));
                item.put("name", m.path("name").asText(""));
                item.put("dosage", m.path("dosage").asText(""));
                String rawSlot = m.path("slot").asText("").trim();
                item.put("slot", rawSlot.isEmpty() ? "Morning" : rawSlot);
                String rawTime = m.path("time").asText("").trim();
                item.put("time", rawTime.isEmpty() ? "08:00 AM" : rawTime);
                item.put("instruction", m.path("instruction").asText("As prescribed"));
                item.put("confidence", m.path("confidence").asDouble(0.85));
                item.put("issue", m.path("issue").asText(""));
                meds.add(item);
            }

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("docName", file.getOriginalFilename());
            result.put("docType", isPrescription ? "Prescription" : "Lab Report");
            result.put("isBlurry", parsed.path("isBlurry").asBoolean(false));
            result.put("note", parsed.path("note").asText("Extracted via Gemini OCR. Please verify all values."));
            result.put("labs", labs);
            result.put("medicines", meds);
            return result;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("OCR scan interrupted", e);
        } catch (IllegalArgumentException | IntegrationNotConfiguredException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalStateException("OCR scan failed: " + e.getMessage(), e);
        }
    }

    // Cheat: Starts OCR/AI extraction for the uploaded document after an extraction provider is selected.
    public Map<String, Object> startExtraction(String documentId) {
        throw new IntegrationNotConfiguredException("Use /api/documents/ocr-scan for direct OCR extraction");
    }

    // Cheat: Loads machine candidates and their confidence flags so the UI can show the human review screen.
    public Map<String, Object> getReview(String documentId) {
        Map<String, Object> review = extractionRepository.getReview(documentId);
        if (review == null) throw new ResourceNotFoundException("No extraction exists for this document yet");
        return review;
    }

    // Cheat: Requires explicit user confirmation and non-empty corrected values before saving extracted fields.
    public Map<String, Object> confirm(String documentId, ExtractionConfirmRequestDTO request) {
        if (request.getFields() == null || request.getFields().isEmpty()) {
            throw new IllegalArgumentException("Confirm at least one reviewed field");
        }
        for (ExtractedFieldDTO field : request.getFields()) {
            if (field.getFieldName() == null || field.getFieldName().isBlank()) {
                throw new IllegalArgumentException("Every reviewed field needs a name");
            }
            if (field.getValue() == null || field.getValue().isBlank()) {
                throw new IllegalArgumentException("Unclear fields must be corrected before confirmation");
            }
            if (field.getConfidence() != null && (field.getConfidence() < 0 || field.getConfidence() > 1)) {
                throw new IllegalArgumentException("Extraction confidence must be between 0 and 1");
            }
        }
        return extractionRepository.confirm(documentId, request);
    }
}
