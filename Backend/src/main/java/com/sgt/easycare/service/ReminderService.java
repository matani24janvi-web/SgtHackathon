package com.sgt.easycare.service;

import com.sgt.easycare.dto.DoseActionRequestDTO;
import com.sgt.easycare.repository.ReminderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class ReminderService {
    @Autowired
    ReminderRepository reminderRepository;

    // Cheat: Requests today's reminders grouped by time slot from ReminderRepository.
    public List<Map<String, Object>> getToday(int patientId) { return reminderRepository.getToday(patientId); }

    // Cheat: Accepts only Taken, Snooze, or Skip and limits the MVP snooze to 15 minutes before saving.
    public Map<String, Object> recordAction(int patientId, int reminderId, DoseActionRequestDTO request) {
        String action = request.getAction() == null ? "" : request.getAction().trim().toUpperCase();
        if (!List.of("TAKEN", "SNOOZE", "SKIP").contains(action)) {
            throw new IllegalArgumentException("Action must be Taken, Snooze, or Skip");
        }
        if ("SNOOZE".equals(action)) request.setSnoozeMinutes(15);
        return reminderRepository.recordAction(patientId, reminderId, request);
    }

    // Cheat: Requests adherence and missed-dose data for the caregiver dashboard from ReminderRepository.
    public Map<String, Object> getAdherence(int patientId) { return reminderRepository.getAdherence(patientId); }
}
