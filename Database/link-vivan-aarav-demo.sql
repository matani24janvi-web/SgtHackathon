-- Rename the existing Priya demo account and link it to Aarav's demo profile.
-- Keep the existing email and password so the account can still sign in.
USE medical_report_companion;
START TRANSACTION;
UPDATE users SET full_name = 'Vivan Sharma'
WHERE user_id = 'acaa0d7a-d55c-4a5b-be18-27d9ba341ee8'
  AND email = 'priya.sharma@demo.com' AND full_name = 'Priya Sharma' AND role = 'CAREGIVER';
INSERT INTO caregiver_patients
  (caregiver_patient_id, caregiver_id, patient_id, relationship, permission_level)
SELECT UUID(), u.user_id, p.patient_id, 'Primary caregiver', 'MANAGE'
FROM users u JOIN patients p ON p.patient_id = '40000000-0000-4000-8000-000000000001'
LEFT JOIN caregiver_patients cp ON cp.caregiver_id = u.user_id AND cp.patient_id = p.patient_id
WHERE u.user_id = 'acaa0d7a-d55c-4a5b-be18-27d9ba341ee8'
  AND u.email = 'priya.sharma@demo.com' AND u.full_name = 'Vivan Sharma' AND u.role = 'CAREGIVER'
  AND cp.caregiver_patient_id IS NULL;
COMMIT;
