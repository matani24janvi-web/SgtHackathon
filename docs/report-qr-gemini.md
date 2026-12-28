# Doctor report QR and Gemini

Open Patient → My Profile → Doctor report QR, then select Generate report QR. Each QR opens the specific saved report for 60 minutes. Anyone with the link can read it until expiry. Share it only with the intended doctor.

For a local demo, the profile detects the backend's private LAN address. Connect the phone and computer to the same Wi-Fi and allow the backend port through Windows Firewall if needed. Scan with Google Lens and open the link. Network isolation or firewall rules can prevent access. For remote use, deploy a reachable HTTPS EasyCare website and backend, and set `VITE_PUBLIC_APP_URL` to the website origin when building the UI.

To enable Gemini, create a key at https://aistudio.google.com/apikey and set `GEMINI_API_KEY` in the backend run configuration's environment variables. Optionally set `GEMINI_MODEL`. Restart the backend. Never put the key in frontend code or commit it.

The backend sends selected verified lab values, dates, reference ranges, and aggregate dose counts to Gemini when a key is configured. Patient names and documents are excluded. Review your privacy obligations and obtain appropriate consent before using real health data. When Gemini is unavailable or no key is set, the backend produces a labeled local summary. AI summaries require clinician review.

Google's structured output documentation is at https://ai.google.dev/gemini-api/docs/structured-output.
