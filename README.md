# EasyCare — Medical Report Companion & Medicine Reminders

This repository is organized into three work areas so the UI, backend, and database schema can be developed and reviewed separately.

| Folder | Purpose |
| --- | --- |
| [`UI/`](UI/README.md) | Existing React/Vite prototype. Its current screens and styling are preserved. |
| [`Backend/`](Backend/README.md) | Reserved for the Spring Boot backend. No backend structure has been created yet. |
| [`Database/`](Database/README.md) | Reserved for the schema work, with the initial ERD and workflow references. |
| [`docs/`](docs/architecture.md) | Shared architecture, draft API contract, and schema notes. |

The shared docs are working drafts. The API routes and schema details need agreement between the UI, backend, and database owners before they are treated as final.

## Project goal

Help patients and caregivers review synthetic medical documents, confirm extracted details, understand reports in plain language, track lab trends, and manage confirmed medicine reminders. The app must not diagnose or recommend dose changes, and it must not guess unreadable values or doses.

## Current UI

Run the UI from its folder:

```bash
cd UI
npm install
npm run dev
```

See [`UI/README.md`](UI/README.md) for the screen flow and simple folder guide.
