# EasyCare integration

## Run locally

1. Start MySQL and make sure the `medical_report_companion` database from
   `Database/medical_report_companion_mysql.sql` already exists. The original
   SQL script drops tables, so do not rerun it over data you need.
2. Open a terminal in `Backend`. Set `DB_URL`, `DB_USERNAME` and `DB_PASSWORD`
   if your local connection differs from the values in `application.yaml`.
   Run `.\gradlew.bat bootRun` with Java 21. Startup creates the two additional
   integration tables if they do not exist. The database user needs CREATE permission.
3. Open another terminal in `UI`. Run `npm.cmd install` and
   `npm.cmd run dev`. Open the address printed by Vite. Its API proxy forwards
   `/api` requests to port 8081.

## Try the family voice alarm

1. Register a caregiver and create a patient with an email and password.
2. In Doses, add a confirmed synthetic medicine scheduled a few minutes ahead.
3. Record and save a short family voice message in the same screen. Allow microphone access.
4. Switch to the patient dashboard and sign in. Select **Turn on alarms** and
   allow sound. Keep the dashboard open until the scheduled minute.
5. Taken, Snooze and Skip update the saved dose log. Snooze delays the alarm
   by 15 minutes.

The recording is saved under the backend's `uploads/family-voice` directory.
Browsers may block autoplay or suspend background tabs. This is an in-app
alarm and cannot reliably ring when the browser is closed or the device sleeps.
Use HTTPS or localhost for microphone access.

## Data flow

The React API client in `UI/src/api/easycare.js` calls the Spring controllers.
Services validate requests and repositories read and write MySQL using JDBC.
The dashboard endpoint loads the profile, medicines, dose logs, verified labs,
documents, reports, contacts and caregiver links. Open dashboards refresh every
30 seconds. The patient voice player retrieves the saved recording from the backend.

Uploads require manual transcription and confirmation until an OCR provider is
configured. The built-in sample documents are synthetic demo data. Notification
preferences are stored; automatic external delivery needs a delivery worker.
Twilio test messages and voice calls require configured credentials, eligible
recipients and, for interactive calls, a publicly reachable callback URL.
The demo does not implement production-grade authenticated sessions or
authorization. Use synthetic data only.
