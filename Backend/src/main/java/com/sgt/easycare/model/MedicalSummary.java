package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class MedicalSummary {
    private Integer reportId;
    private String language;
    private String summaryText;
    private Boolean consultDoctorPrompt;
    private List<String> doctorQuestions;
}
