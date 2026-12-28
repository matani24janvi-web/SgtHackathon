package com.sgt.easycare.service;

import com.sgt.easycare.dto.ExtractionConfirmRequestDTO;
import com.sgt.easycare.dto.ExtractedFieldDTO;
import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import com.sgt.easycare.repository.ExtractionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class ExtractionService {
    @Autowired
    ExtractionRepository extractionRepository;

    // Cheat: Starts OCR/AI extraction for the uploaded document after an extraction provider is selected.
    public Map<String, Object> startExtraction(int documentId) {
        throw new IntegrationNotConfiguredException("OCR/document extraction provider");
    }

    // Cheat: Loads machine candidates and their confidence flags so the UI can show the human review screen.
    public Map<String, Object> getReview(int documentId) {
        return extractionRepository.getReview(documentId);
    }

    // Cheat: Requires explicit user confirmation and non-empty corrected values before saving extracted fields.
    public Map<String, Object> confirm(int documentId, ExtractionConfirmRequestDTO request) {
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
        }
        return extractionRepository.confirm(documentId, request);
    }
}
