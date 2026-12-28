package com.sgt.easycare.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class PatientUpdateRequestDTO {
    private String name;
    private LocalDate dateOfBirth;
    private String gender;
    private String bloodGroup;
    private String medicalHistory;
    private String allergies;
    private String preferredLanguage;
    private String hospitalId;
    private String doctorId;
}
