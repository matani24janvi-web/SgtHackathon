package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ReportShare {
    private String shareId;
    private String patientId;
    private String createdBy;
    private String tokenHash;
    private String accessType;
    private LocalDateTime expiresAt;
    private Boolean revoked;
}
