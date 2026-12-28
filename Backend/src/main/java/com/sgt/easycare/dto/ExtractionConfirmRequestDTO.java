package com.sgt.easycare.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ExtractionConfirmRequestDTO {
    @NotEmpty
    @Valid
    private List<ExtractedFieldDTO> fields;
    private String confirmedBy;
}
