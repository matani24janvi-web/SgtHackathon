package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EmergencyContact {
    private String contactId;
    private String patientId;
    private String name;
    private String relation;
    private String phone;
}
