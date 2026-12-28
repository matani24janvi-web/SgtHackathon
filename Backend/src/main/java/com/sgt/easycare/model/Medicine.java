package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Medicine {
    private String medicineId;
    private String patientId;
    private String documentId;
    private String name;
    private String dose;
    private String instructions;
    private java.time.LocalDate startDate;
    private java.time.LocalDate endDate;
    private Double totalQuantity;
    private Double remainingQuantity;
    private String quantityUnit;
    private Double lowStockThreshold;
    private String status;
}
