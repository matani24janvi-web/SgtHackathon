package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PatientLoginRequestDTO {
    @NotBlank
    private String loginId;
    @NotBlank
    private String pin;
}
