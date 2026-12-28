package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoseActionRequestDTO {
    @NotBlank
    private String action;
    private Integer snoozeMinutes;
}
