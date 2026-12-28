package com.sgt.easycare.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PatientUpdateRequestDTO {
    private String name;
    private Integer age;
    private String bloodGroup;
    private String medicalHistory;
    private String allergies;
    private String doctorName;
    private String hospitalName;
}
