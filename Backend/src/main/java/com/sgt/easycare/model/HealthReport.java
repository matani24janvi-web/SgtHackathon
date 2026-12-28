package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class HealthReport {
    private Integer reportId;
    private Integer patientId;
    private String status;
    private LocalDateTime generatedAt;
}
