package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class DoseAction {
    private String reminderId;
    private String scheduleId;
    private String action;
    private LocalDateTime scheduledAt;
    private LocalDateTime actionAt;
    private LocalDateTime snoozedUntil;
    private String recordedBy;
    private String notes;
}
