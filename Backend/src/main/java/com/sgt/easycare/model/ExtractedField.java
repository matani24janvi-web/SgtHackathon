package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ExtractedField {
    private String fieldName;
    private String value;
    private String unit;
    private String referenceRange;
    private Double confidence;
    private Boolean needsReview;
    private Boolean userConfirmed;
}
