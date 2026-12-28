# Schema Notes

**Status: initial notes only.** The database member owns the final ERD and SQL. The image in `Database/reference/initial-schema-erd.png` is context, not a final design decision.

## Data areas implied by the MVP

- Patient accounts/profiles and caregiver accounts.
- Consent-based links between caregivers and patients, with access scope and revocation.
- Uploaded documents and extraction runs/status.
- Candidate extracted lab/medicine fields, including confidence and unreadable/ambiguous flags.
- User-confirmed lab reports, values, units, and reference ranges for trend history.
- Confirmed medicine details and reminder schedules.
- Dose actions such as Taken, Snooze, and Skip, with timestamps.

These may map to more or fewer tables. Agree on ownership and relationships with the backend/UI contract before settling names or columns.

## Decisions to make with the schema owner

1. How a caregiver's consented access is represented, checked, and revoked.
2. Whether raw uploaded files are stored locally, in object storage, or outside the MVP; the database should store a safe reference rather than assume a storage provider.
3. How extracted candidate data is separated from verified/confirmed data so uncertain values cannot be mistaken for facts.
4. How lab test names, units, reference ranges, and dates are normalized enough for trends across reports.
5. How medicine schedules represent time slots, exact times, dose text, and user-confirmed status.
6. Whether dose actions are append-only history records and how snooze state is represented.
7. How demo records remain synthetic and are reset for judging.

## Handoff checklist

- ERD and SQL setup script match the agreed contract.
- Foreign keys and indexes support patient-scoped reads and trend queries.
- Required/optional fields and delete behavior are explicit.
- Seed data is synthetic and separate from schema creation where practical.
- No real patient information or credentials are committed.
