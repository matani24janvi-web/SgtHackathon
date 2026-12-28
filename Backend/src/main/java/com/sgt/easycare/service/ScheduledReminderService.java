package com.sgt.easycare.service;

import com.sgt.easycare.repository.NotificationRepository;
import com.sgt.easycare.repository.ReminderDispatchRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class ScheduledReminderService {
    private static final Logger log = LoggerFactory.getLogger(ScheduledReminderService.class);
    private static final List<LocalTime> TIMES = List.of(LocalTime.of(10, 0), LocalTime.NOON, LocalTime.of(13, 0));
    private final ReminderDispatchRepository dispatches;
    private final NotificationRepository preferences;
    private final TwilioSmsService sms;
    private final TwilioWhatsAppService whatsapp;
    @Value("${easycare.reminders.enabled:false}") private boolean enabled;
    @Value("${easycare.reminders.patient-id:}") private String patientId;
    @Value("${easycare.reminders.recipient-phone:}") private String phone;
    @Value("${easycare.reminders.zone:Asia/Kolkata}") private String zone;

    public ScheduledReminderService(ReminderDispatchRepository dispatches, NotificationRepository preferences,
                                    TwilioSmsService sms, TwilioWhatsAppService whatsapp) {
        this.dispatches = dispatches;
        this.preferences = preferences;
        this.sms = sms;
        this.whatsapp = whatsapp;
    }

    // Check each 15 seconds. Only the current scheduled minute is sent, with no late catch-up.
    @Scheduled(fixedDelay = 15000)
    public void tick() {
        if (!enabled || patientId.isBlank() || !validPhone(phone)) return;
        ZonedDateTime now = ZonedDateTime.now(ZoneId.of(zone));
        LocalTime slot = now.toLocalTime().withSecond(0).withNano(0);
        if (!TIMES.contains(slot)) return;
        Map<String, Object> prefs = preferences.getPreferences(patientId);
        if (on(prefs.get("smsEnabled"))) send(now, slot, "SMS");
        if (on(prefs.get("whatsappEnabled"))) send(now, slot, "WHATSAPP");
    }

    private void send(ZonedDateTime now, LocalTime slot, String channel) {
        if (!dispatches.claim(patientId, now.toLocalDate(), slot, channel)) return;
        String time = slot.format(DateTimeFormatter.ofPattern("h:mm a", java.util.Locale.ENGLISH));
        String message = "EasyCare reminder for " + time
                + ": Please check your scheduled medicine reminder in EasyCare and follow your verified prescription.";
        try {
            Map<String, Object> receipt = channel.equals("SMS")
                    ? sms.sendSms(phone, message) : whatsapp.sendReminder(phone, message, time);
            String sid = String.valueOf(receipt.getOrDefault("messageSid", ""));
            dispatches.finish(patientId, now.toLocalDate(), slot, channel, "ACCEPTED", sid);
        } catch (RuntimeException e) {
            dispatches.finish(patientId, now.toLocalDate(), slot, channel, "FAILED", null);
            log.warn("Scheduled {} reminder failed for slot {} ({})", channel, slot, e.getClass().getSimpleName());
        }
    }

    private boolean on(Object value) {
        return Boolean.TRUE.equals(value) || (value instanceof Number n && n.intValue() != 0);
    }

    public static boolean validPhone(String phone) {
        return phone != null && phone.matches("^\\+[1-9]\\d{7,14}$") && !phone.matches("^\\+910{5,}.*");
    }
}
