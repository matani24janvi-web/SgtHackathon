package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class MedicalDocument {
    private Integer documentId;
    private Integer patientId;
    private String fileName;
    private String documentType;
    private String status;
    private LocalDateTime uploadedAt;
}
