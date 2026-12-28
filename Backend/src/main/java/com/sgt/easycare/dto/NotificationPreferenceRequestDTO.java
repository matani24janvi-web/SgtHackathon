package com.sgt.easycare.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class NotificationPreferenceRequestDTO {
    private Boolean smsEnabled;
    private Boolean whatsappEnabled;
    private Boolean telegramEnabled;
}
