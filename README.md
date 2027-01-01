# EasyCare — Elderly-First Medical Report Companion & AI Care Assistant

> **Helping elderly patients and their family caregivers understand medical reports, stay on top of daily medicines, and connect through multilingual AI voice check-ins — without guessing values or giving unsafe medical advice.**

## Live Deployment

- **Live App (UI):** https://easycare-ui.onrender.com
- **Backend API:** https://easycare-backend-l4z0.onrender.com
- **Repository:** https://github.com/matani24janvi-web/SgtHackathon
- **Demo Accounts:** Caregiver `yami.khan@example.test` | Patients `suhani.shah@example.test`, `meera.shah@example.test`, `rajesh.shah@example.test` | Password: `EasyCareDemo123!`

---

## The Problem

1. **Medical jargon & unreadable reports:** Lab reports and prescriptions are dense, technical, and often blurry—leaving elderly patients confused about what their numbers mean or when to take their medicines.
2. **Missed doses & caregiver anxiety:** Working family members struggle to monitor whether aging parents took their morning/evening doses, especially on busy or travel days.
3. **Language & literacy barriers:** Most health apps are English-only and text-heavy, making them difficult for elderly users who prefer **Hindi**, **Marathi**, or spoken audio guidance.
4. **Unsafe AI hallucinations:** Generic AI tools often guess blurry numbers or give unauthorized dosage/diagnosis advice, which is dangerous in healthcare.

---

## The Solution

**EasyCare** bridges patients, caregivers, and doctors in one simple, elderly-first Progressive Web App (PWA) backed by Spring Boot and MySQL:

- **AI Document & Prescription OCR (`Gemini Vision`):** Upload a lab report or prescription PDF/image to extract readings and medicine schedules automatically, followed by a mandatory **Human-in-the-Loop Verification** screen where blurry/low-confidence values are flagged and never guessed.
- **Multilingual Audio Report Guide (`English`, `हिन्दी`, `मराठी`):** Translates verified summaries on demand and reads them aloud (with backend TTS fallback when device speech packs are missing).
- **AI Voice Check-In & Emergency Family Calls:**
  - **Bolna AI Phone Calls:** One-tap **Family Emergency Call** and **Reminder Call** place real cellular voice calls (`+91` / global) that share the patient's report summary and medicine reminders, listen to the patient, and return a transcript and summary.
  - **Free In-App Browser AI Call:** `$0` browser microphone + speech synthesis check-in powered by Gemini that outputs structured `summary`, `reminderStatus`, `patientNotes`, and `followUpActions`.
  - **Twilio Voice / SMS / WhatsApp Support:** Configurable conference and reminder callbacks.
- **Doctor Report QR & Clean Clinical Export:** Generates a 60-minute scannable QR link to a verified snapshot of the patient's health report with **Save Report (.txt)** and **Print / Save PDF** support.
- **Event Day Mode:** Organizes the patient's daily timeline around **Essential Medicines** during family events, travel, or outings while keeping all alarms active.

---

## Our USP (What Makes EasyCare Different)

| Differentiator | How EasyCare Delivers It |
| --- | --- |
| **Zero-Guessing Clinical Safety** | Low-confidence OCR fields are highlighted and blocked from saving until a human explicitly confirms them. EasyCare never diagnoses or recommends dose changes. |
| **True Voice-First Accessibility** | Combines **Bolna AI phone calls** (works on any normal phone), **Free Browser AI Voice Calls**, and **Hindi/Marathi audio playback** so elderly users don't have to read small text. |
| **Dual Patient + Caregiver Portals** | Elderly patients get a calm, large-button daily timeline and SOS/Family Call buttons; caregivers get multi-patient adherence tracking, lab trend charts, and doctor appointment check-ins. |
| **Instant Doctor Handoff via QR** | A 60-minute expiring QR code opens a clean, printable clinical report—no app install required for the doctor. |

---

## Tech Stack & Repository Structure

| Folder | Stack & Purpose |
| --- | --- |
| [`UI/`](UI/README.md) | React 18, Vite 6, Tailwind CSS v4, Recharts, ZXing QR (`npm run dev` / `Dockerfile` with Nginx) |
| [`Backend/`](Backend/README.md) | Java 21, Spring Boot 4.1, Spring JDBC, MySQL Connector, Gemini API, Bolna AI, Bland AI, Twilio |
| [`Database/`](Database/README.md) | MySQL schema (`medical_report_companion_mysql.sql`) & Railway demo bootstrap (`railway-demo-bootstrap.sql`) |
| [`docs/`](docs/railway-deploy.md) | Architecture notes and step-by-step Railway deployment guide |

---

## Quick Start

### 1. Local Development

```bash
# Backend (port 8081)
cd Backend
# Set DB_PASSWORD (and optional GEMINI_API_KEY / BOLNA_API_KEY / TWILIO_* env vars)
./gradlew bootRun

# UI (port 5173)
cd UI
npm install
npm run dev
```

### 2. Deploy on Railway

See [`docs/railway-deploy.md`](docs/railway-deploy.md) for the full 3-service setup:
1. **MySQL** service initialized with `Database/railway-demo-bootstrap.sql`
2. **Backend** service (root directory `/Backend`, uses `Backend/Dockerfile`) with `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `GEMINI_API_KEY`, and optional `BOLNA_API_KEY` / `BOLNA_AGENT_ID`
3. **UI** service (root directory `/UI`, uses `UI/Dockerfile`) with `BACKEND_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:8080`
