package com.sgt.easycare.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReportShareRequestDTO {
    private Integer expiresInMinutes;
    private String recipientName;
    private String recipientContact;
    private String accessType;
}
