package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class MedicineRequestDTO {
    @NotBlank
    private String name;
    @NotBlank
    private String dose;
    @NotBlank
    private String slot;
    @NotBlank
    private String time;
    private String instruction;
    private Boolean userConfirmed;
    private LocalDate startDate;
    private LocalDate endDate;
    @PositiveOrZero
    private Double totalQuantity;
    private String quantityUnit;
    @PositiveOrZero
    private Double lowStockThreshold;
}
