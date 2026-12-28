package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// Cheat: Carries a doctor appointment RSVP/reminder payload for WhatsApp or SMS delivery.
public class AppointmentNotificationRequestDTO {
    @NotBlank(message = "recipientPhone is required")
    @Pattern(regexp = "^\\+[1-9]\\d{7,14}$", message = "recipientPhone must be in E.164 format")
    private String recipientPhone;

    private String channel = "WHATSAPP";
    private String patientName;
    private String doctorName;
    private String visitDate;
    private String visitTime;
    private String clinicName;
    private String rsvpStatus; // COMING | NOT_ATTENDING | DONE | PENDING

    // Cheat: Returns recipient phone number.
    public String getRecipientPhone() { return recipientPhone; }
    // Cheat: Sets recipient phone number.
    public void setRecipientPhone(String recipientPhone) { this.recipientPhone = recipientPhone; }

    // Cheat: Returns message channel (WHATSAPP or SMS).
    public String getChannel() { return channel; }
    // Cheat: Sets message channel (WHATSAPP or SMS).
    public void setChannel(String channel) { this.channel = channel; }

    // Cheat: Returns patient display name.
    public String getPatientName() { return patientName; }
    // Cheat: Sets patient display name.
    public void setPatientName(String patientName) { this.patientName = patientName; }

    // Cheat: Returns assigned doctor name.
    public String getDoctorName() { return doctorName; }
    // Cheat: Sets assigned doctor name.
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    // Cheat: Returns formatted appointment date.
    public String getVisitDate() { return visitDate; }
    // Cheat: Sets formatted appointment date.
    public void setVisitDate(String visitDate) { this.visitDate = visitDate; }

    // Cheat: Returns formatted appointment time.
    public String getVisitTime() { return visitTime; }
    // Cheat: Sets formatted appointment time.
    public void setVisitTime(String visitTime) { this.visitTime = visitTime; }

    // Cheat: Returns clinic or hospital name.
    public String getClinicName() { return clinicName; }
    // Cheat: Sets clinic or hospital name.
    public void setClinicName(String clinicName) { this.clinicName = clinicName; }

    // Cheat: Returns RSVP status (COMING, NOT_ATTENDING, DONE, or PENDING).
    public String getRsvpStatus() { return rsvpStatus; }
    // Cheat: Sets RSVP status.
    public void setRsvpStatus(String rsvpStatus) { this.rsvpStatus = rsvpStatus; }
}
