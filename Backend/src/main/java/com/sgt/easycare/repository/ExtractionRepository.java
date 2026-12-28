package com.sgt.easycare.repository;

import com.sgt.easycare.dto.ExtractedFieldDTO;
import com.sgt.easycare.dto.ExtractionConfirmRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Repository
public class ExtractionRepository extends PendingSqlRepository {
    private static final Pattern RANGE_PATTERN = Pattern.compile("(-?\\d+(?:\\.\\d+)?)\\s*(?:-|to)\\s*(-?\\d+(?:\\.\\d+)?)", Pattern.CASE_INSENSITIVE);

    // Cheat: Review screen gets the newest extraction JSON, confidence flags, and verification status.
    public Map<String, Object> getReview(String documentId) {
        return findOne("""
                SELECT extraction_id AS extractionId, document_id AS documentId,
                       extracted_data AS extractedData, confidence_score AS confidenceScore,
                       low_confidence_flags AS lowConfidenceFlags,
                       verification_status AS verificationStatus, extracted_at AS extractedAt
                FROM document_extractions
                WHERE document_id = ?
                ORDER BY extracted_at DESC
                LIMIT 1
                """, documentId);
    }

    // Cheat: Confirmed fields replace the pending extraction JSON and verified lab fields are copied into lab_results.
    @Transactional
    public Map<String, Object> confirm(String documentId, ExtractionConfirmRequestDTO request) {
        Map<String, Object> document = findOne("""
                SELECT document_id, patient_id, document_type
                FROM medical_documents WHERE document_id = ?
                """, documentId);
        if (document == null) throw new ResourceNotFoundException("Document not found");

        List<ExtractedFieldDTO> fields = request.getFields();
        String dataJson = fieldsToJson(fields);
        List<String> flags = fields.stream()
                .filter(field -> Boolean.TRUE.equals(field.getNeedsReview()))
                .map(ExtractedFieldDTO::getFieldName).toList();
        String flagsJson = stringsToJson(flags);
        double averageConfidence = fields.stream().map(ExtractedFieldDTO::getConfidence)
                .filter(value -> value != null).mapToDouble(Double::doubleValue).average().orElse(0.0);
        String verificationStatus = flags.isEmpty() ? "VERIFIED" : "CORRECTED";

        Map<String, Object> existing = findOne("""
                SELECT extraction_id FROM document_extractions
                WHERE document_id = ? ORDER BY extracted_at DESC LIMIT 1
                """, documentId);
        String extractionId;
        if (existing == null) {
            extractionId = UUID.randomUUID().toString();
            jdbcTemplate.update("""
                    INSERT INTO document_extractions
                        (extraction_id, document_id, extracted_data, confidence_score,
                         low_confidence_flags, verification_status)
                    VALUES (?, ?, CAST(? AS JSON), ?, CAST(? AS JSON), ?)
                    """, extractionId, documentId, dataJson, averageConfidence, flagsJson, verificationStatus);
        } else {
            extractionId = String.valueOf(existing.get("extraction_id"));
            jdbcTemplate.update("""
                    UPDATE document_extractions
                    SET extracted_data = CAST(? AS JSON), confidence_score = ?,
                        low_confidence_flags = CAST(? AS JSON), verification_status = ?, verified_at = NOW()
                    WHERE extraction_id = ?
                    """, dataJson, averageConfidence, flagsJson, verificationStatus, extractionId);
        }

        if ("LAB_REPORT".equals(document.get("document_type"))) {
            saveConfirmedLabFields(documentId, String.valueOf(document.get("patient_id")), fields, verificationStatus);
        }
        jdbcTemplate.update("UPDATE medical_documents SET processing_status = 'PROCESSED' WHERE document_id = ?", documentId);
        return findOne("""
                SELECT extraction_id AS extractionId, document_id AS documentId,
                       extracted_data AS extractedData, confidence_score AS confidenceScore,
                       low_confidence_flags AS lowConfidenceFlags, verification_status AS verificationStatus,
                       verified_at AS verifiedAt
                FROM document_extractions WHERE extraction_id = ?
                """, extractionId);
    }

    // Cheat: Each confirmed lab field becomes one structured patient metric with its value, units, and reference range.
    private void saveConfirmedLabFields(String documentId, String patientId,
                                        List<ExtractedFieldDTO> fields, String verificationStatus) {
        jdbcTemplate.update("DELETE FROM lab_results WHERE document_id = ?", documentId);
        for (ExtractedFieldDTO field : fields) {
            BigDecimal numericValue = decimalOrNull(field.getValue());
            BigDecimal referenceMin = null;
            BigDecimal referenceMax = null;
            if (field.getReferenceRange() != null) {
                Matcher matcher = RANGE_PATTERN.matcher(field.getReferenceRange());
                if (matcher.find()) {
                    referenceMin = new BigDecimal(matcher.group(1));
                    referenceMax = new BigDecimal(matcher.group(2));
                }
            }
            jdbcTemplate.update("""
                    INSERT INTO lab_results
                        (lab_result_id, patient_id, document_id, test_name, test_value, textual_value,
                         unit, reference_min, reference_max, test_date, verification_status)
                    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(document_date, CURRENT_DATE), ?
                    FROM medical_documents WHERE document_id = ?
                    """, UUID.randomUUID().toString(), patientId, documentId, field.getFieldName(), numericValue,
                    numericValue == null ? field.getValue() : null, field.getUnit(), referenceMin,
                    referenceMax, verificationStatus, documentId);
        }
    }

    // Cheat: Converts confirmed extraction fields to valid JSON for the document_extractions JSON column.
    private String fieldsToJson(List<ExtractedFieldDTO> fields) {
        StringBuilder json = new StringBuilder("[");
        for (int index = 0; index < fields.size(); index++) {
            if (index > 0) json.append(',');
            ExtractedFieldDTO field = fields.get(index);
            json.append("{\"fieldName\":").append(jsonString(field.getFieldName()))
                    .append(",\"value\":").append(jsonString(field.getValue()))
                    .append(",\"unit\":").append(jsonString(field.getUnit()))
                    .append(",\"referenceRange\":").append(jsonString(field.getReferenceRange()))
                    .append(",\"confidence\":").append(field.getConfidence() == null ? "null" : field.getConfidence())
                    .append(",\"needsReview\":").append(field.getNeedsReview() == null ? "null" : field.getNeedsReview())
                    .append('}');
        }
        return json.append(']').toString();
    }

    // Cheat: Converts low-confidence field names to a valid JSON array for the extraction review record.
    private String stringsToJson(List<String> values) {
        return "[" + values.stream().map(this::jsonString).collect(java.util.stream.Collectors.joining(",")) + "]";
    }

    // Cheat: Escapes quotes, slashes, and control characters so user-edited text remains valid JSON.
    private String jsonString(String value) {
        if (value == null) return "null";
        StringBuilder escaped = new StringBuilder("\"");
        for (char character : value.toCharArray()) {
            switch (character) {
                case '"' -> escaped.append("\\\"");
                case '\\' -> escaped.append("\\\\");
                case '\n' -> escaped.append("\\n");
                case '\r' -> escaped.append("\\r");
                case '\t' -> escaped.append("\\t");
                default -> {
                    if (character < 0x20) escaped.append(String.format("\\u%04x", (int) character));
                    else escaped.append(character);
                }
            }
        }
        return escaped.append('"').toString();
    }

    // Cheat: Numeric lab values become decimals; words or ambiguous values stay in the textual_value column.
    private BigDecimal decimalOrNull(String value) {
        try {
            return value == null ? null : new BigDecimal(value.trim());
        } catch (NumberFormatException exception) {
            return null;
        }
    }
}
