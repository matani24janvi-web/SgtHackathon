package com.sgt.easycare.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ExtractedFieldDTO {
    private String fieldName;
    private String value;
    private String unit;
    private String referenceRange;
    private Double confidence;
    private Boolean needsReview;
}
