package com.sgt.easycare.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class Notification {
    private String notificationId;
    private String patientId;
    private String recipientUserId;
    private String doseLogId;
    private String notificationType;
    private String channel;
    private String message;
    private String deliveryStatus;
    private LocalDateTime scheduledAt;
    private LocalDateTime sentAt;
    private LocalDateTime createdAt;
}
