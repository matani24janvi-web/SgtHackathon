package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class LabResult {
    private Integer labResultId;
    private Integer patientId;
    private String metric;
    private Double value;
    private String unit;
    private String referenceRange;
    private LocalDate reportDate;
    private Boolean userConfirmed;
}
