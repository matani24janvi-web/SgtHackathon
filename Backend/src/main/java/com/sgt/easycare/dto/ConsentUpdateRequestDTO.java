package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ConsentUpdateRequestDTO {
    @NotNull
    private Boolean consentGranted;
    private String accessLevel;
}
