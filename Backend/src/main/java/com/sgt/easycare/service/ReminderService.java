package com.sgt.easycare.service;

import com.sgt.easycare.dto.DoseActionRequestDTO;
import com.sgt.easycare.repository.ReminderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Locale;

@Service
public class ReminderService {
    @Autowired
    ReminderRepository reminderRepository;

    @Autowired
    TwilioVoiceService twilioVoiceService;

    // Cheat: Requests today's reminders grouped by time slot from ReminderRepository.
    public List<Map<String, Object>> getToday(String patientId) { return reminderRepository.getToday(patientId); }

    // Cheat: Accepts only Taken, Snooze, or Skip and limits the MVP snooze to 15 minutes before saving.
    public Map<String, Object> recordAction(String patientId, String reminderId, DoseActionRequestDTO request) {
        String action = request.getAction() == null ? "" : request.getAction().trim().toUpperCase();
        if (!List.of("TAKEN", "SNOOZE", "SKIP").contains(action)) {
            throw new IllegalArgumentException("Action must be Taken, Snooze, or Skip");
        }
        if ("SNOOZE".equals(action)) request.setSnoozeMinutes(15);
        return reminderRepository.recordAction(patientId, reminderId, request);
    }

    // Cheat: Requests adherence and missed-dose data for the caregiver dashboard from ReminderRepository.
    public Map<String, Object> getAdherence(String patientId) { return reminderRepository.getAdherence(patientId); }

    // Cheat: A patient reminder call checks the dose, builds TwiML, then Twilio calls the supplied patient phone.
    public Map<String, Object> startVoiceReminderCall(String patientId, String reminderId, String recipientPhone) {
        reminderRepository.getVoiceCallReminder(patientId, reminderId);
        String promptTwiMl = buildVoiceReminderPrompt(patientId, reminderId);
        return twilioVoiceService.startReminderCall(patientId, reminderId, recipientPhone, promptTwiMl);
    }

    // Cheat: Twilio's signed answer callback becomes Taken, Snooze, or Skip and is saved through the normal reminder flow.
    public String recordVoiceReminderAnswer(String patientId, String reminderId, String speechResult, String digits) {
        String action = mapVoiceAnswer(speechResult, digits);
        if (action == null) {
            return voiceResponse("I could not understand your answer. This dose is still unconfirmed. Please use the app or ask your caregiver for help.");
        }
        DoseActionRequestDTO request = new DoseActionRequestDTO();
        request.setAction(action);
        recordAction(patientId, reminderId, request);
        return switch (action) {
            case "TAKEN" -> voiceResponse("Okay. I marked this dose as taken.");
            case "SNOOZE" -> voiceResponse("Okay. I snoozed this reminder for fifteen minutes.");
            default -> voiceResponse("Okay. I marked this dose as skipped.");
        };
    }

    // Cheat: Reads a pending reminder and builds the spoken English question plus Taken/Snooze/Skip choices.
    public String buildVoiceReminderPrompt(String patientId, String reminderId) {
        Map<String, Object> reminder = reminderRepository.getVoiceCallReminder(patientId, reminderId);
        String medicineName = xmlText(String.valueOf(reminder.get("medicineName")));
        String dose = reminder.get("dose") == null ? "" : xmlText(String.valueOf(reminder.get("dose")));
        String prompt = "It is time for your scheduled medicine, " + medicineName
                + (dose.isBlank() ? "" : ", " + dose)
                + ". If you have taken it, say taken or press 1. To snooze for fifteen minutes, say snooze or press 2. To skip, say skip or press 3.";
        return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>"
                + "<Response><Gather input=\"speech dtmf\" language=\"en-IN\" timeout=\"5\" "
                + "speechTimeout=\"auto\" numDigits=\"1\" actionOnEmptyResult=\"true\" method=\"POST\" "
                + "action=\"" + twilioVoiceService.getReminderAnswerUrl(patientId, reminderId) + "\">"
                + "<Say language=\"en-IN\">" + prompt + "</Say></Gather>"
                + "<Say language=\"en-IN\">No answer was received. This dose remains unconfirmed.</Say>"
                + "<Hangup/></Response>";
    }

    // Cheat: Converts the small supported set of speech phrases or keypad digits without guessing unclear answers.
    private String mapVoiceAnswer(String speechResult, String digits) {
        if ("1".equals(digits)) return "TAKEN";
        if ("2".equals(digits)) return "SNOOZE";
        if ("3".equals(digits)) return "SKIP";
        String answer = speechResult == null ? "" : speechResult.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[.!?,]", "").replaceAll("\\s+", " ");
        if (List.of("taken", "yes", "done", "i took it", "i have taken it", "already taken",
                "i took my medicine", "i have taken my medicine").contains(answer)) return "TAKEN";
        if (List.of("snooze", "later", "remind me later", "snooze please", "snooze for 15 minutes")
                .contains(answer)) return "SNOOZE";
        if (List.of("skip", "skipped", "skip this dose", "i want to skip").contains(answer)) return "SKIP";
        return null;
    }

    // Cheat: Wraps a short spoken response in TwiML and escapes text before returning XML to Twilio.
    private String voiceResponse(String message) {
        return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>"
                + "<Response><Say language=\"en-IN\">" + xmlText(message) + "</Say><Hangup/></Response>";
    }

    // Cheat: Escapes database text so medicine names and response text remain valid TwiML XML.
    private String xmlText(String value) {
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&apos;");
    }
}
