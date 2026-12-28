# Frontend and Backend Contract

**Status: backend contract mapped to the SQL schema.** The UI still uses mock data and needs an API adapter before it can call these endpoints.

## Contract rules

- IDs are UUID strings from MySQL `CHAR(36)` columns.
- Use JSON for regular requests and `multipart/form-data` for document upload.
- Upload includes `uploadedBy`, a valid `users.user_id`, because the schema requires an uploader.
- Do not save unconfirmed extraction values or create medicine reminders from unconfirmed names, doses, or timings.
- Keep summaries informational, do not diagnose or recommend dose changes, and flag uncertain values for human review.
- Path UUIDs are not authentication. Session/token auth and patient/caregiver authorization still need implementation.

## Implemented endpoint groups

| Feature | Endpoint | Persistence |
| --- | --- | --- |
| Health | `GET /api/health` | No database write |
| Patient login | `POST /api/patients/login` | Reads `users` and `patients`; request has `email`, `password` |
| Hospital patient setup | `POST /api/patients/hospital-setup` | Inserts `users` and `patients`; request has `name`, `email`, `password`, `dateOfBirth` and profile fields |
| Patient profile | `GET /api/patients/{patientId}`, `PUT /api/patients/{patientId}` | Reads/updates `patients` |
| Caregiver account | `POST /api/caregivers/register`, `POST /api/caregivers/login` | Inserts/reads `users`; registration/login use `email`, `password` |
| Caregiver patient setup | `POST /api/caregivers/{caregiverId}/patients` | Inserts `patients`, `caregiver_patients`, and optional `emergency_contacts` |
| Caregiver access | `GET /api/caregivers/{caregiverId}/patients`, `PUT /api/caregivers/{caregiverId}/patients/{patientId}/consent` | Reads/updates `caregiver_patients` |
| Document upload | `POST /api/patients/{patientId}/documents` | Stores file locally, inserts `medical_documents`; multipart fields: `file`, `documentType`, `uploadedBy` |
| Document list | `GET /api/patients/{patientId}/documents` | Reads `medical_documents` |
| Extraction review | `GET /api/documents/{documentId}/extraction`, `PUT /api/documents/{documentId}/extraction/confirm` | Reads/writes `document_extractions`; confirmed lab fields also write `lab_results` |
| Medicine | `GET/POST /api/patients/{patientId}/medicines`, `PUT /api/patients/{patientId}/medicines/{medicineId}` | Reads/writes `medicines` and `medication_schedules` |
| Reminders | `GET /api/patients/{patientId}/reminders/today`, `POST /api/patients/{patientId}/reminders/{reminderId}/actions`, `GET .../adherence` | Reads/writes `dose_logs`; `reminderId` is a dose-log UUID |
| Twilio spoken reminder call | `POST /api/patients/{patientId}/reminders/{reminderId}/voice-call` | Immediately calls the supplied verified phone; Twilio reads the saved reminder and signed speech/keypad callbacks update `dose_logs` |
| Lab trends | `GET /api/patients/{patientId}/lab-trends` | Reads confirmed `lab_results`; optional `metric`, `from`, and `to` query parameters |
| Health reports | `POST /api/patients/{patientId}/health-reports`, `POST .../{reportId}/share`, `POST .../{reportId}/send-to-doctor` | Writes `health_reports`, `report_share_tokens`, and `report_deliveries` |
| Emergency | `GET/POST /api/patients/{patientId}/emergency-contacts`, `POST .../sos` | Reads/writes `emergency_contacts`; SOS writes an in-app `notifications` row |
| Missed-dose alerts | `GET /api/patients/{patientId}/notifications/missed-dose-alerts` | Marks overdue doses and reads `dose_logs` |
| Twilio test SMS | `POST /api/patients/{patientId}/notifications/sms/test` | Sends a fixed synthetic test SMS and records status in `notifications`; JSON body has `recipientPhone` in international format |
| Twilio test WhatsApp | `POST /api/patients/{patientId}/notifications/whatsapp/test` | Sends a fixed synthetic WhatsApp message and records status in `notifications`; JSON body has `recipientPhone` in international format; Sandbox recipient must have joined |
| Twilio live group call | `POST /api/caregivers/group-calls` | Starts outbound calls to 2–5 consenting participants and connects answered calls in one live conference; JSON body has `participantContacts` in international format |
| Caregiver missed-dose SMS | `POST /api/patients/{patientId}/notifications/missed-dose-alerts/{reminderId}/send-sms` | Sends to linked caregiver accounts with phone numbers and records status in `notifications` |

## Still blocked by schema/provider setup

- Notification preference routes need a `notification_preferences` table; the supplied SQL does not have one.
- Support community routes need a community-post table; the supplied SQL does not have one.
- `/api/documents/{documentId}/extraction/run` needs an OCR provider.
- Twilio SMS and Voice use `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER`; the sender number must support the service. Twilio WhatsApp uses the same account credentials plus `TWILIO_WHATSAPP_FROM` in `whatsapp:+...` format and `TWILIO_WHATSAPP_CONTENT_SID` for an approved template. For Sandbox testing, use the sender shown on the trial page and have the recipient join the Sandbox. Interactive voice reminder callbacks also need `TWILIO_PUBLIC_BASE_URL` set to a public HTTPS backend URL. Telegram needs a provider setup. Doctor delivery currently records a `PENDING` row only.
- Twilio Voice calls use the configured `TWILIO_FROM_NUMBER`, which must support Voice. Trial accounts may call only verified recipient numbers. Starting the group-call route places real calls immediately.

## Example patient setup request

```json
{
  "name": "Synthetic Demo Patient",
  "email": "patient@example.test",
  "password": "change-this-demo-password",
  "dateOfBirth": "1952-04-12",
  "gender": "MALE",
  "bloodGroup": "B+",
  "medicalHistory": "Synthetic demo history",
  "allergies": "None recorded",
  "preferredLanguage": "HINDI"
}
```
