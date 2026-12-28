package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EmergencyContact {
    private Integer contactId;
    private Integer patientId;
    private String name;
    private String relation;
    private String phone;
}
