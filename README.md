# EasyCare — SGT Hacks 2026 (PWA Frontend)

Elderly-first Medical Report Companion & Medicine Reminders built with **React**, **Tailwind CSS v4**, **Recharts**, and **PWA support** (manifest + service worker).

## Architecture (Two Independent Dashboards)
- **Patient Dashboard**: Initial profile created by hospital -> Patient logs in -> Uploads own reports/prescriptions -> Verifies extracted data -> Plain-language summaries (EN / हिन्दी / मराठी) with voice read-aloud -> Daily Morning/Afternoon/Night reminders (`Taken / Snooze 15m / Skip`) -> Verified lab trend charts -> SOS & Emergency contacts.
- **Caregiver Dashboard**: **Independent onboarding (NO hospital required)** -> Registers & creates patient profiles -> Uploads & verifies reports -> Manages reminders & medicine stock refill countdown -> Missed-dose alerts -> Multi-patient switching & linked family consent -> Generated health report & doctor consultation questions.

## Folder Structure
```text
public/
  manifest.json            # PWA install config
  sw.js                    # Simple offline-first service worker
  icon.svg                 # EasyCare logo icon
  welcome-bg.jpg           # Welcome screen family photo
src/
  main.jsx                 # React entry + service worker registration
  index.css                # Tailwind CSS v4 theme + elderly-first defaults
  App.jsx                  # Screen navigation + shared patient state
  data/
    mockData.js            # Synthetic patients, labs, meds, blurry OCR demos
    translations.js        # English, Hindi, Marathi text
  utils/
    helpers.js             # Voice read-aloud, adherence, stock & badge helpers
  components/              # Reusable UI pieces
    Badge.jsx, BottomNav.jsx, Button.jsx, Card.jsx,
    Header.jsx, Logo.jsx, Modal.jsx, TrendChart.jsx
  features/                # Feature pages split by workflow
    welcome/               # WelcomePage, ChooseDashboardPage
    onboarding/            # PatientLoginPage, CaregiverAuthPage
    shared/                # DocumentUploadModal, VerificationScreen,
                           # ReportSummaryCard, HealthReportModal
    patient/               # PatientDashboard, PatientProfileView
    caregiver/             # CaregiverDashboard, AddMedicineModal, ManagePatientModal
```

## Run Locally
```bash
npm install
npm run dev
```

## Demo Credentials
- **Patient Dashboard (Hospital-created profile)**: ID `EASY-1042`, PIN `1234`
- **Caregiver Dashboard**: One-tap demo sign-in or register a new caregiver independently (no hospital needed)
- **Blurry Extraction Test**: Inside either dashboard, click **Upload Report** -> try **Blurry Unseen Prescription** or **Smudged Lab Slip** to verify missing values are never guessed and must be entered manually.

> Synthetic medical data only. Not a medical diagnosis or dosage recommendation tool.
