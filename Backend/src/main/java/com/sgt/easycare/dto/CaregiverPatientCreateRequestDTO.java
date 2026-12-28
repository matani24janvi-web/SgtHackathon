package com.sgt.easycare.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CaregiverPatientCreateRequestDTO {
    @NotBlank
    private String name;
    @NotNull
    @Min(1)
    @Max(120)
    private Integer age;
    private String allergies;
    private String doctorName;
    private String emergencyPhone;
}
