package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class LabResult {
    private String labResultId;
    private String patientId;
    private String documentId;
    private String testName;
    private Double value;
    private String textualValue;
    private String unit;
    private Double referenceMin;
    private Double referenceMax;
    private LocalDate testDate;
    private String verificationStatus;
}
