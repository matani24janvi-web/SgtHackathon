package com.sgt.easycare.service;

import com.sgt.easycare.repository.DocumentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Service
public class DocumentService {
    @Autowired
    DocumentRepository documentRepository;

    // Cheat: Rejects empty or unsupported files, then passes the upload to DocumentRepository for metadata storage.
    public Map<String, Object> upload(int patientId, MultipartFile file, String documentType) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Choose a non-empty PDF or image");
        String fileName = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        if (!(fileName.endsWith(".pdf") || fileName.endsWith(".png") || fileName.endsWith(".jpg") || fileName.endsWith(".jpeg"))) {
            throw new IllegalArgumentException("Only PDF, PNG, and JPG files are supported");
        }
        return documentRepository.saveUpload(patientId, file, documentType);
    }

    // Cheat: Requests the patient's uploaded document rows from DocumentRepository.
    public List<Map<String, Object>> getDocuments(int patientId) {
        return documentRepository.getDocuments(patientId);
    }
}
