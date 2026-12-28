# EasyCare Backend

Spring Boot backend organized in the familiar **Controller → Service → Repository → MySQL** flow. A short cheat line above each function says where the request goes next.

## Database connection

The backend reads `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` from the environment. The local URL defaults to `jdbc:mysql://localhost:3306/medical_report_companion`. Set `DB_PASSWORD` in IntelliJ's Run Configuration instead of committing a password in this file.

Twilio SMS and Voice read `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` from the environment. WhatsApp reads `TWILIO_WHATSAPP_FROM`, formatted as `whatsapp:+...`, and `TWILIO_WHATSAPP_CONTENT_SID`, an approved WhatsApp content template SID. The current Twilio trial flow uses `whatsapp:+17372508034` as its sender. Voice reminder callbacks also need `TWILIO_PUBLIC_BASE_URL`, a public HTTPS address forwarding to local port `8081` (for local development, use an HTTPS tunnel such as ngrok). No credentials belong in `application.yaml` or Git. Each configured Twilio sender must be enabled for its product.

Uploaded PDF and image bytes are saved in the local `uploads/` folder by default. The database stores the file path and metadata.

## Database-backed flows

Repositories use parameterized `JdbcTemplate` SQL against `Database/medical_report_companion_mysql.sql`. IDs in this schema are UUID strings, so route IDs and Java repository arguments use `String`.

- Patient account/profile creation, login, lookup, and update (`users`, `patients`).
- Caregiver registration/login, caregiver-created patient profiles, linked patient list, and consent link (`users`, `patients`, `caregiver_patients`).
- Document upload metadata and listing (`medical_documents`). The upload request also needs the UUID of the uploading user as `uploadedBy`.
- Human-confirmed extraction storage (`document_extractions`); confirmed lab-report fields are copied into `lab_results`.
- Medicine and daily reminder setup, daily dose rows, Taken/Snooze/Skip actions, stock decrement after Taken, and adherence (`medicines`, `medication_schedules`, `dose_logs`).
- Verified lab trends (`lab_results`).
- Safe data-only health report generation, translated informational summary rows, secure share-token hashes, and doctor delivery records (`health_reports`, `report_share_tokens`, `report_deliveries`).
- Emergency contact CRUD and an in-app SOS notification (`emergency_contacts`, `notifications`).
- Missed-dose alert rows from overdue dose logs.
- Twilio SMS test sends and explicit missed-dose SMS sends to linked caregivers, with delivery status saved in `notifications`.
- Twilio WhatsApp test sends, with delivery status saved in `notifications`.
- Twilio live group calls: the backend calls 2–5 phone numbers and connects answered participants in one conference.
- Twilio spoken reminder calls: an explicit API request calls one patient, reads a pending reminder, and accepts Taken/Snooze/Skip by speech or keypad; signed Twilio callbacks save recognized answers to `dose_logs`.

## Features that still need schema or provider work

- The supplied SQL has no `notification_preferences` table, so SMS/WhatsApp/Telegram preference GET/PUT is not persisted yet.
- The supplied SQL has no community-post table, so support community posts are not persisted yet.
- OCR extraction needs an OCR provider. User confirmation is saved, but `/extraction/run` reports that the provider is not configured.
- WhatsApp requires the Twilio Sandbox to be activated and the recipient to join it; Twilio SMS and Voice routes need account credentials and a sender enabled for that product. Doctor delivery currently writes a `PENDING` database record. SOS currently writes an in-app emergency notification only.
- Login verifies password hashes and returns account/profile data, but session/token authentication and authorization checks are not implemented yet. UUID path values are identifiers, not access control.

## Request changes to note

- IDs such as `patientId`, `medicineId`, and `documentId` are UUID strings (for example `40000000-0000-4000-8000-000000000001`), not integers.
- Patient setup now needs `name`, `email`, `password`, and `dateOfBirth`; optional profile fields follow the database columns.
- Caregiver registration/login uses `email` and `password`. Caregiver-created profiles use `dateOfBirth` rather than age because the SQL schema stores date of birth.
- Multipart document upload requires `file`, `documentType` (`PRESCRIPTION` or `LAB_REPORT`), and `uploadedBy` (a valid `users.user_id`).
- Twilio test SMS: `POST /api/patients/{patientId}/notifications/sms/test` with `{"recipientPhone":"+12025550123"}`. This sends one fixed synthetic test message.
- Twilio test WhatsApp: `POST /api/patients/{patientId}/notifications/whatsapp/test` with `{"recipientPhone":"+12025550123"}`. The recipient must first join the Twilio Sandbox; set `TWILIO_WHATSAPP_FROM` to the sender shown in the trial flow and `TWILIO_WHATSAPP_CONTENT_SID` to the approved template SID.
- Twilio live conference: `POST /api/caregivers/group-calls` with `{"participantContacts":["+12025550123","+12025550123"]}`. Twilio calls both numbers and bridges answered participants. Use only consenting participants; a call starts immediately.
- Twilio reminder call: `POST /api/patients/{patientId}/reminders/{reminderId}/voice-call` with `{"recipientPhone":"+12025550123"}`. This immediately calls the supplied verified number; `TWILIO_PUBLIC_BASE_URL` must point to the running backend so Twilio can fetch the prompt and post the answer. Speech matching records only clear supported phrases; unclear answers remain pending.
- Caregiver missed-dose SMS: `POST /api/patients/{patientId}/notifications/missed-dose-alerts/{reminderId}/send-sms`. It sends to linked caregivers with saved phone numbers.

## Run from IntelliJ

Run `EasyCareApplication`; the server uses port `8081` by default. Restart it after changing datasource settings. A healthy app startup alone does not prove MySQL is reachable because Hikari is configured to let the server start before the database is ready.
