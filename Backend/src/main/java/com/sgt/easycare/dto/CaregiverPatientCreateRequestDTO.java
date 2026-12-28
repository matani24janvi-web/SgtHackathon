package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class CaregiverPatientCreateRequestDTO {
    @NotBlank
    private String name;

    @NotNull
    @PastOrPresent
    private LocalDate dateOfBirth;

    private String gender;
    private String bloodGroup;
    private String medicalHistory;
    private String allergies;
    private String doctorId;
    private String doctorName;
    private String relationship;
    private String emergencyPhone;
    @Email
    private String email;
    @Size(min = 8, max = 100)
    private String password;
}
