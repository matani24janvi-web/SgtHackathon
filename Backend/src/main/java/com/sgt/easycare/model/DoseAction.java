package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class DoseAction {
    private Integer reminderId;
    private Integer patientId;
    private String action;
    private LocalDateTime actionTime;
    private LocalDateTime nextReminderTime;
}
