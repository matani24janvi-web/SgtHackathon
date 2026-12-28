package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PatientProfile {
    private String patientId;
    private String userId;
    private String name;
    private java.time.LocalDate dateOfBirth;
    private String gender;
    private String bloodGroup;
    private String medicalHistory;
    private String allergies;
    private String preferredLanguage;
    private String hospitalId;
    private String doctorName;
    private String doctorId;
    private String hospitalName;
    private String onboardingSource;
}
