package com.sgt.easycare.service;

// Cheat: Builds richly formatted, emoji-friendly WhatsApp and SMS templates for EasyCare alerts and doctor visit RSVPs.
public final class MessageTemplateBuilder {
    private MessageTemplateBuilder() {
    }

    // Cheat: Formats a welcoming WhatsApp test message with bold headings, indentation, and emojis.
    public static String buildWhatsAppTestMessage(String patientName) {
        String name = (patientName == null || patientName.isBlank()) ? "Friend" : patientName.trim();
        return "💜 *EasyCare — Connected!*\n"
                + "━━━━━━━━━━━━━━━━━━━━\n\n"
                + "Namaste *" + name + "* 🙏\n"
                + "Your WhatsApp care alerts are now *active* and ready to help.\n\n"
                + "✨ *What you will receive:*\n"
                + "   • 💊 Daily medicine reminders\n"
                + "   • 📅 Monthly doctor visit check-ins\n"
                + "   • 🚨 Missed-dose family alerts\n"
                + "   • 📋 Easy report summaries\n\n"
                + "🩺 _Reminder only — not a medical diagnosis._\n"
                + "— *Team EasyCare* 💙";
    }

    // Cheat: Formats a clean, structured SMS test message with line breaks and friendly icons.
    public static String buildSmsTestMessage(String patientName) {
        String name = (patientName == null || patientName.isBlank()) ? "Friend" : patientName.trim();
        return "💜 EasyCare SMS Connected!\n"
                + "------------------------\n"
                + "Hello " + name + ",\n"
                + "Your SMS alerts are active:\n"
                + "  • 💊 Medicine reminders\n"
                + "  • 📅 Doctor visit alerts\n"
                + "  • 🚨 Family missed-dose updates\n"
                + "Note: Reminders only, not medical advice.";
    }

    // Cheat: Formats a caring missed-dose WhatsApp alert with medicine details and check-in guidance.
    public static String buildMissedDoseWhatsAppMessage(String medicineName, String dose, String scheduledAt) {
        return "🚨 *EasyCare — Missed Dose Alert*\n"
                + "━━━━━━━━━━━━━━━━━━━━\n\n"
                + "A scheduled medicine needs a quick check-in:\n\n"
                + "   💊 *Medicine:* " + safe(medicineName) + "\n"
                + "   ⚖️ *Dosage:* " + safe(dose) + "\n"
                + "   ⏰ *Scheduled:* " + safe(scheduledAt) + "\n\n"
                + "💛 Please gently check with the patient.\n"
                + "⚠️ _Never double a dose without asking a doctor._\n\n"
                + "— *EasyCare Family Care*";
    }

    // Cheat: Formats a concise, readable missed-dose SMS with indentation and emojis.
    public static String buildMissedDoseSmsMessage(String medicineName, String dose, String scheduledAt) {
        return "🚨 EasyCare Missed Dose Alert\n"
                + "------------------------\n"
                + "  • 💊 Medicine: " + safe(medicineName) + "\n"
                + "  • ⚖️ Dose: " + safe(dose) + "\n"
                + "  • ⏰ Time: " + safe(scheduledAt) + "\n\n"
                + "Please check in with the patient.\n"
                + "Reminder only — do not double dose without doctor advice.";
    }

    // Cheat: Formats a monthly/timely doctor appointment message with Coming and Not Attending RSVP options.
    public static String buildAppointmentMessage(String channel,
                                                 String patientName,
                                                 String doctorName,
                                                 String visitDate,
                                                 String visitTime,
                                                 String clinicName,
                                                 String rsvpStatus) {
        String statusLine = switch (safeUpper(rsvpStatus)) {
            case "COMING" -> "✅ *Status:* CONFIRMED — Coming to visit";
            case "NOT_ATTENDING" -> "❌ *Status:* NOT ATTENDING — Needs reschedule";
            case "DONE" -> "🎉 *Status:* COMPLETED — Visit marked done";
            default -> "⏳ *Status:* Please confirm attendance";
        };

        if ("SMS".equalsIgnoreCase(channel)) {
            return "📅 EasyCare Doctor Visit Reminder\n"
                    + "------------------------\n"
                    + "Patient: " + safe(patientName) + "\n"
                    + "  • 🩺 Doctor: " + safe(doctorName) + "\n"
                    + "  • 📆 Date: " + safe(visitDate) + "\n"
                    + "  • ⏰ Time: " + safe(visitTime) + "\n"
                    + "  • 🏥 Clinic: " + safe(clinicName) + "\n"
                    + "  • " + statusLine.replace("*", "") + "\n\n"
                    + "Reply:\n"
                    + "  1 = COMING ✅\n"
                    + "  2 = NOT ATTENDING ❌";
        }

        return "📅 *EasyCare — Doctor Appointment Check-In*\n"
                + "━━━━━━━━━━━━━━━━━━━━\n\n"
                + "Namaste *" + safe(patientName) + "* 🙏\n"
                + "Here is your upcoming visit update:\n\n"
                + "   🩺 *Doctor:* " + safe(doctorName) + "\n"
                + "   📆 *Date:* " + safe(visitDate) + "\n"
                + "   ⏰ *Time:* " + safe(visitTime) + "\n"
                + "   🏥 *Location:* " + safe(clinicName) + "\n\n"
                + statusLine + "\n\n"
                + "👇 *Please reply with one option:*\n"
                + "   ✅ *COMING* — I will attend this visit\n"
                + "   ❌ *NOT ATTENDING* — Please reschedule\n\n"
                + "📋 _Carry your verified EasyCare Health Report & ID._\n"
                + "— *Team EasyCare* 💜";
    }

    // Cheat: Prevents null values from showing literally inside formatted alerts.
    private static String safe(String value) {
        return (value == null || value.isBlank()) ? "Not specified" : value.trim();
    }

    // Cheat: Normalizes an RSVP status string safely for switch matching.
    private static String safeUpper(String value) {
        return value == null ? "" : value.trim().toUpperCase();
    }
}
