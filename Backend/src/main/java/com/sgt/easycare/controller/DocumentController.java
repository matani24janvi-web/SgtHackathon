package com.sgt.easycare.controller;

import com.sgt.easycare.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/documents")
public class DocumentController {
    @Autowired
    DocumentService documentService;

    // Cheat: PDF/image upload comes here; the service will validate the file and save document metadata.
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> upload(@PathVariable String patientId,
                                                       @RequestParam("uploadedBy") String uploadedBy,
                                                       @RequestParam("file") MultipartFile file,
                                                       @RequestParam("documentType") String documentType) {
        return ResponseEntity.ok(documentService.upload(patientId, uploadedBy, file, documentType));
    }

    // Cheat: Patient dashboard asks for uploaded reports; the service will return this patient's document list.
    @GetMapping
    public ResponseEntity<?> getDocuments(@PathVariable String patientId) {
        return ResponseEntity.ok(documentService.getDocuments(patientId));
    }
}
