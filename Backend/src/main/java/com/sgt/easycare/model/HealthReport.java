package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class HealthReport {
    private String reportId;
    private String patientId;
    private String documentId;
    private String generatedBy;
    private String summary;
    private String language;
    private String reportUrl;
    private String reportType;
    private String status;
    private LocalDateTime generatedAt;
}
