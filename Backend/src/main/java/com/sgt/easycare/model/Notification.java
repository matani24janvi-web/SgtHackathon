package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class Notification {
    private Integer notificationId;
    private Integer patientId;
    private String channel;
    private String message;
    private String status;
    private LocalDateTime createdAt;
}
