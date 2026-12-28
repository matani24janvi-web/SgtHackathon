package com.sgt.easycare.service;

import com.sgt.easycare.repository.DocumentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import java.util.List;
import java.util.Map;

@Service
public class DocumentService {
    @Autowired
    DocumentRepository documentRepository;

    @Value("${app.storage-dir:uploads}")
    private String storageDirectory;

    // Cheat: Rejects empty or unsupported files, then passes the upload to DocumentRepository for metadata storage.
    public Map<String, Object> upload(String patientId, String uploadedBy, MultipartFile file, String documentType) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Choose a non-empty PDF or image");
        String fileName = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        if (!(fileName.endsWith(".pdf") || fileName.endsWith(".png") || fileName.endsWith(".jpg") || fileName.endsWith(".jpeg"))) {
            throw new IllegalArgumentException("Only PDF, PNG, and JPG files are supported");
        }
        String type = documentType == null ? "" : documentType.trim().toUpperCase();
        if (!java.util.Set.of("PRESCRIPTION", "LAB_REPORT").contains(type)) {
            throw new IllegalArgumentException("Document type must be PRESCRIPTION or LAB_REPORT");
        }
        String cleanName = Path.of(file.getOriginalFilename()).getFileName().toString();
        String storedName = UUID.randomUUID() + "_" + cleanName.replaceAll("[^a-zA-Z0-9._-]", "_");
        Path directory = Path.of(storageDirectory).toAbsolutePath().normalize();
        Path destination = directory.resolve(storedName).normalize();
        if (!destination.startsWith(directory)) throw new IllegalArgumentException("Invalid file name");
        try {
            Files.createDirectories(directory);
            file.transferTo(destination);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not store uploaded file", exception);
        }
        return documentRepository.saveUpload(patientId, uploadedBy, file.getOriginalFilename(),
                destination.toString(), type);
    }

    // Cheat: Requests the patient's uploaded document rows from DocumentRepository.
    public List<Map<String, Object>> getDocuments(String patientId) {
        return documentRepository.getDocuments(patientId);
    }
}
