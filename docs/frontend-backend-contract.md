# Frontend and Backend Contract

**Status: draft for team review.** These are proposed resource boundaries based on the problem statement and current UI. They are not yet finalized endpoint definitions. Confirm names, payloads, and authentication before implementation.

## Contract rules to agree on

- Use JSON for regular requests and responses; use `multipart/form-data` for a document upload.
- Every document extraction result must distinguish a machine-extracted candidate from a user-confirmed value. Include confidence/uncertainty so blurry or ambiguous fields can be flagged.
- Do not save unconfirmed extracted lab values or create reminders from unconfirmed medicine details.
- Never infer missing numbers, units, reference ranges, medicine names, doses, or timings.
- Every patient-owned resource must be authorized for the signed-in patient or an explicitly consented caregiver.
- Use consistent error responses with a stable code and a readable message. Agree on exact status codes and JSON shape before wiring the UI.
- Keep generated summaries informational, in English plus the selected regional language, and free of diagnosis or dose-change advice.

## Proposed endpoint groups

| Feature | Proposed operation | Main UI use | State |
| --- | --- | --- | --- |
| Patient profiles | Create, list, view/update profile | Hospital setup, patient login, caregiver patient switch | Define auth and ownership first |
| Caregiver access | Register/login, link caregiver with consent, revoke access | Caregiver onboarding and patient management | Consent model needs agreement |
| Documents | Upload PDF/image; list/view a patient's documents | Upload report/prescription | Upload response and storage choice pending |
| Extraction review | Get extraction candidates; submit corrected/confirmed fields | Verification screen | Must preserve confidence and confirmation status |
| Reports | Read confirmed lab values and summaries | Report summary and history | Decide report/value response shape |
| Medicines | Create/update/list confirmed medicine schedules | Add medicine and schedule screens | Creation requires confirmed name, dose, timing |
| Dose actions | Record Taken, Snooze 15 min, or Skip | Dose timeline/reminder buttons | Define idempotency and action history |
| Trends | Query confirmed values by metric and date range | Trend chart | Define metric/unit handling |

## Data shapes the UI already suggests

The current mock UI has concepts for patient profiles, documents, lab history, summaries, medicines, caregivers, and dose status. Treat those as UX clues, not as finalized database or API models. The backend contract should return stable IDs and timestamps and should represent uncertain extraction separately from verified data.

## Before implementation

For each operation, write the exact HTTP method/path, authentication rule, request JSON or multipart fields, response JSON, validation errors, and one example. Keep the endpoint list synchronized with the UI and schema decisions.
