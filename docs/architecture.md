# EasyCare Architecture

**Status: initial working draft.** This describes the current UI and intended MVP boundary. It is not a final backend design.

## Product boundary

EasyCare supports patients and optional family caregivers. It accepts synthetic lab reports or prescriptions, extracts candidate information, lets a person review and correct it, then saves only confirmed information. It presents plain-language English and one regional-language summary, tracks selected lab metrics, and schedules medicine reminders after the medicine name, dose, and timing have been confirmed.

The product does not diagnose, change doses, or fill in missing/unreadable numbers or medicine details. Unclear extraction must be shown as uncertain and sent for human correction.

## High-level architecture

```text
Patient or caregiver browser
        |
        v
React UI (UI/)
  screens, forms, review, reminders, trends
        |
        | HTTP/JSON contract (mapped in frontend-backend-contract.md)
        v
Spring Boot API (Backend/; feature-layer contracts created, SQL pending final schema)
  controllers -> services -> JdbcTemplate repositories
        |
        v
MySQL database (schema in Database/medical_report_companion_mysql.sql)
```

Database-backed flows use the supplied SQL schema. OCR, external message delivery, and group calling still need providers. Low-confidence fields need explicit flags and user confirmation before persistence or reminder creation.

## Current UI navigation

`UI/src/main.jsx` mounts `App`. `UI/src/App.jsx` owns the current screen name and shared demo state, then renders the screen component for that state:

```text
WelcomePage -> ChooseDashboardPage
                   |-> PatientLoginPage -> PatientDashboard
                   `-> CaregiverAuthPage -> CaregiverDashboard
```

Shared upload and verification components are opened from the dashboards. The UI is currently a frontend prototype using synthetic mock data and browser storage; it is not yet connected to the backend.

## Suggested feature sequence

1. Confirm roles, patient/caregiver access, and consent requirements.
2. Agree on the data model and endpoint contract.
3. Implement patient/caregiver profile basics and access rules.
4. Implement document upload and a safe extraction/review/confirmation flow.
5. Implement confirmed medicine reminders and Taken/Snooze/Skip actions.
6. Implement verified lab history and trend queries.
7. Add summaries, accessibility, and stretch features after core flows work.
