package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CaregiverRegisterRequestDTO {
    @NotBlank
    private String name;
    @NotBlank
    private String contact;
}
