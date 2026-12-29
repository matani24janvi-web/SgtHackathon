package com.sgt.easycare.controller;

import com.sgt.easycare.dto.ExtractionConfirmRequestDTO;
import com.sgt.easycare.service.ExtractionService;
import org.springframework.beans.factory.annotation.Autowired;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
public class ExtractionController {
    @Autowired
    ExtractionService extractionService;

    // Direct Gemini OCR scan for uploaded PDFs and images.
    @PostMapping(value = "/api/documents/ocr-scan", consumes = "multipart/form-data")
    public ResponseEntity<?> scanFile(@RequestParam("file") MultipartFile file,
                                      @RequestParam(value = "docType", defaultValue = "Lab Report") String docType) {
        return ResponseEntity.ok(extractionService.scanUploadedFile(file, docType));
    }

    // Cheat: Upload flow asks the service to start extraction; provider setup is handled below the controller.
    @PostMapping("/api/documents/{documentId}/extraction/run")
    public ResponseEntity<?> startExtraction(@PathVariable String documentId) {
        return ResponseEntity.ok(extractionService.startExtraction(documentId));
    }

    // Cheat: Review screen asks for extracted candidates and confidence flags; the service will return them without guessing values.
    @GetMapping("/api/documents/{documentId}/extraction")
    public ResponseEntity<?> getExtraction(@PathVariable String documentId) {
        return ResponseEntity.ok(extractionService.getReview(documentId));
    }

    // Cheat: User corrections and confirmation come here; the service will save only the confirmed fields.
    @PutMapping("/api/documents/{documentId}/extraction/confirm")
    public ResponseEntity<?> confirmExtraction(@PathVariable String documentId,
                                               @Valid @RequestBody ExtractionConfirmRequestDTO request) {
        return ResponseEntity.ok(extractionService.confirm(documentId, request));
    }
}
