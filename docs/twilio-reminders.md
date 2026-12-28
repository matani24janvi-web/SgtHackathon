# Scheduled Twilio reminders and family calls

The local demo scheduler checks 10:00 AM, 12:00 PM and 1:00 PM daily in Asia/Kolkata. It sends a generic reminder to the configured patient phone for each enabled channel. The backend must be running during the scheduled minute. Missed slots are not sent later. Each patient/date/time/channel is claimed once in `reminder_dispatches` to prevent duplicate sends. `ACCEPTED` means Twilio accepted the request, not that the phone received it.

Set these environment variables in the backend run configuration. Keep credentials out of Git.

```text
TWILIO_ACCOUNT_SID=<your account SID>
TWILIO_AUTH_TOKEN=<your auth token>
TWILIO_WHATSAPP_FROM=whatsapp:+17372508034
TWILIO_SMS_FROM_NUMBER=<SMS-capable Twilio sender>
TWILIO_VOICE_FROM_NUMBER=<voice-capable Twilio number or verified caller ID>
EASYCARE_REMINDERS_ENABLED=true
EASYCARE_REMINDER_PATIENT_ID=<patient UUID>
EASYCARE_REMINDER_PHONE=<recipient in +countrycode format>
EASYCARE_FAMILY_PHONE=<family member in +countrycode format>
```

Enable SMS and WhatsApp in the patient's notification preferences. The WhatsApp sandbox requires the recipient to join and limits free-form messages to the 24-hour customer-service window. For scheduled messages outside the window, configure `TWILIO_REMINDER_CONTENT_SID` with a suitable approved WhatsApp template and, if required, `TWILIO_REMINDER_CONTENT_VARIABLES` as JSON matching its placeholders. `{time}` and `{message}` are substituted. The template must match the intended reminder text. Trial restrictions may require verified recipient numbers and limit available senders.

The patient dashboard's Family Emergency Call button requests a Twilio conference for the patient and the family number. If no real family number is configured or stored, the dialog asks for it. Twilio calls both participants, subject to account restrictions. A WhatsApp sandbox number cannot be used as an SMS or voice sender. Calls can incur charges.

Inspect attempts in MySQL with `SELECT reminder_date, reminder_time, channel, status, provider_sid FROM reminder_dispatches ORDER BY created_at DESC;` and check Twilio Messaging/Call logs for final delivery and call status.
