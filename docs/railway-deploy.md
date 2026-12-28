# Railway demo deployment

Deploy three services from the same GitHub project. Keep the MySQL service private after importing the demo data.

## 1. MySQL

Add a MySQL service in Railway. Use its public TCP proxy temporarily with MySQL Workbench to connect to the Railway database. Select the target database (usually `railway`) and execute `Database/railway-demo-bootstrap.sql`. This creates missing tables and inserts synthetic records without dropping tables. Run it only on the intended demo database. Disable the public proxy if it is no longer needed.

Do not run the original `medical_report_companion_mysql.sql` on an existing database. It drops tables.

## 2. Backend

Add a GitHub service with root directory `/Backend`. Railway will use its Dockerfile. Set these variables in the backend service, replacing MySQL with the actual database service name if needed.

```text
PORT=8080
DB_URL=jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?useSSL=false&allowPublicKeyRetrieval=true
DB_USERNAME=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
```

Use Railway variable references in the variable editor. Configure a public domain for the backend if Twilio needs public webhooks. Set `TWILIO_PUBLIC_BASE_URL` to that HTTPS domain and add the Twilio credentials as private variables. Set `GEMINI_API_KEY` privately if using AI summaries. Keep `EASYCARE_REMINDERS_ENABLED=false` until real recipients have consented and the provider is configured.

## 3. UI

Add another GitHub service with root directory `/UI`. Set these variables, replacing backend with the actual service name.

```text
PORT=8080
BACKEND_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:8080
```

Generate a public domain for the UI. Open it and sign in using the synthetic demo accounts below. The UI proxies /api requests to the private backend.

## Demo accounts

Caregiver `yami.khan@example.test`, patients `suhani.shah@example.test`, `meera.shah@example.test`, and `rajesh.shah@example.test`. Password for these synthetic accounts is `EasyCareDemo123!`.

Each patient has three dated reports and lab readings for trends. Yami is linked to all three profiles. Demo PDFs are shipped with the UI.

## Verification

Run `./gradlew test` in Backend and `npm ci && npm run build` in UI. After deployment, sign in as Yami, switch between the three patients, and check reports, trends and medication history. Sign in as Suhani to check patient insights.

This is a synthetic demonstration. The current API does not provide production-grade access control. Do not put real medical records on a public deployment until authentication, authorization, privacy and security controls have been implemented and reviewed. Demo passwords are public.
