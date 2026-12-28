package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PatientProfile {
    private Integer patientId;
    private String name;
    private Integer age;
    private String bloodGroup;
    private String medicalHistory;
    private String allergies;
    private String doctorName;
    private String hospitalName;
    private String onboardingSource;
}
