package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Medicine {
    private Integer medicineId;
    private Integer patientId;
    private String name;
    private String dose;
    private String slot;
    private String time;
    private String instruction;
    private Boolean userConfirmed;
    private Integer stockCount;
}
