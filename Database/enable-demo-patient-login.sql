-- Enables the synthetic Aarav demo login only if its original placeholder is still present.
USE medical_report_companion;
UPDATE users
SET password_hash = 'pbkdf2$210000$RWFzeUNhcmVEZW1vU2FsdA==$9NFqLsen03k+MCw/HIZNfKX7qMbXftwWGsZIIntBzx8='
WHERE user_id = '10000000-0000-4000-8000-000000000001'
  AND email = 'aarav.patient@example.test'
  AND role = 'PATIENT'
  AND password_hash = '$2b$12$DEMO_PLACEHOLDER_DO_NOT_USE';
