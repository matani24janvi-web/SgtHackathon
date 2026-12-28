package com.sgt.easycare.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class PatientCreateRequestDTO {
    @NotBlank
    @Size(max = 120)
    private String name;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 8, max = 100)
    private String password;

    @NotNull
    @PastOrPresent
    private LocalDate dateOfBirth;

    private String gender;
    private String bloodGroup;
    private String medicalHistory;
    private String allergies;
    private String preferredLanguage = "ENGLISH";
    private String hospitalId;
    private String doctorId;
}
