# EasyCare UI

This is the existing React + Vite UI prototype. The source files and current screen design were kept as they were; the UI was only moved under this folder to make the repository easy to divide between teammates.

## Run locally

```bash
npm install
npm run dev
```

## Simple folder guide

```text
UI/
  public/       Images, icon, PWA manifest, service worker
  src/
    main.jsx    Starts React and loads App
    App.jsx     Owns screen navigation and shared demo state
    index.css   Shared styles and theme
    components/ Small reusable UI pieces
    data/       Synthetic demo data and translations
    features/   Screens grouped by user flow
      welcome/      Welcome and role choice
      onboarding/   Patient login and caregiver setup
      patient/      Patient dashboard and profile view
      caregiver/    Caregiver dashboard and dialogs
      shared/       Upload, verification, and report views
    utils/      Small shared helper functions
```

## How screen navigation works

`main.jsx` renders `App.jsx`. `App.jsx` stores a simple `screen` value and shows the matching screen component. Screen components receive callback props such as `onBack`, `onLoginSuccess`, and `onConfirmExtraction`; those callbacks return actions to `App.jsx`, which changes the screen or shared demo state.

```text
main.jsx -> App.jsx
              |-> WelcomePage -> ChooseDashboardPage
              |-> PatientLoginPage -> PatientDashboard
              `-> CaregiverAuthPage -> CaregiverDashboard
```

The UI currently uses synthetic data in `src/data/mockData.js` and browser `localStorage`. It is not connected to the backend yet. Backend integration should follow the shared draft in [`../docs/frontend-backend-contract.md`](../docs/frontend-backend-contract.md).

## Family voice reminder

From the caregiver dashboard's **Medicines** tab, a caregiver can record and preview one short family voice reminder for the selected patient. The patient can play it now or enable alarms; enabled alarms check medicine times while the patient dashboard stays open. The recording is stored in this browser's local demo profile, so it does not sync between different devices and does not play while the app is closed.

## Demo notes

- Patient demo profile: `EASY-1042`, PIN `1234`.
- The upload screens include blurry/smudged synthetic examples for the human verification flow.
- Use synthetic data only. The app does not provide diagnoses or dose-change advice.
