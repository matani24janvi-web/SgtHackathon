package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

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
}
