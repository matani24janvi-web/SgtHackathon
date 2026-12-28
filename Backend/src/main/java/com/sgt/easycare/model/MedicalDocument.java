package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class MedicalDocument {
    private String documentId;
    private String patientId;
    private String uploadedBy;
    private String fileName;
    private String fileUrl;
    private String documentType;
    private java.time.LocalDate documentDate;
    private String processingStatus;
    private LocalDateTime uploadedAt;
}
