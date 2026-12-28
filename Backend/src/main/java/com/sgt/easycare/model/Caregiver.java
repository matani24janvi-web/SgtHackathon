package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Caregiver {
    private Integer caregiverId;
    private String name;
    private String email;
    private String phone;
}
