package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ReportShare {
    private Integer reportId;
    private String shareToken;
    private LocalDateTime expiresAt;
}
