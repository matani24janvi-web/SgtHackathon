package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EmergencyContactRequestDTO {
    @NotBlank
    private String name;
    private String relation;
    @NotBlank
    private String phone;
    private Integer priorityOrder;
}
