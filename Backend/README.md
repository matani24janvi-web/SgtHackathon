# EasyCare Backend

Spring Boot backend organized in the familiar Controller → Service → Repository flow. Every controller handler has a short cheat line above it showing where the request continues.

## Feature groups covered by the Java files

- Patient profile setup, profile lookup/update, and patient login.
- Caregiver registration/login, caregiver-created patient profiles, and consent links.
- PDF/image upload and document listing.
- Extraction review, confidence-aware correction, and explicit user confirmation.
- Multilingual summary and doctor-question service boundary.
- Confirmed medicine management, schedules, dose history, and Taken/Snooze/Skip actions.
- Lab history/trend query boundary.
- Health report creation, secure-share boundary, and doctor delivery boundary.
- Emergency contacts and SOS boundary.
- Missed-dose alerts and SMS/WhatsApp/Telegram preference boundary.
- Support community and group-call stretch-feature boundaries.

Elderly-first layout, browser read-aloud, and one-tap phone calling stay in the UI. OCR, AI summaries, messaging, and group calling need provider choices and credentials.

## Current SQL state

Controllers, request DTOs, service rules, model classes, repository method signatures, and exceptions are in place. Repository methods currently raise SchemaIntegrationPendingException; their SQL will be added when the database member's final schema and queries arrive. This keeps table names and relationships from being guessed.

Until SQL is connected, schema-backed endpoints return HTTP 503 with a readable message. The health endpoint remains available at GET /api/health.

Authentication/authorization enforcement is also pending the final role and consent schema. The patient and caregiver IDs in route paths are API placeholders and must not be treated as access control yet.

## Run from IntelliJ

Run EasyCareApplication. The server uses port 8081 by default. Database settings are read from DB_URL, DB_USERNAME, and DB_PASSWORD; update the temporary local database name in application.yaml after the schema is finalized.
