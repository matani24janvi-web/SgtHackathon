-- Synthetic demo data only. Safe to rerun for the identified Aarav demo profile.
USE medical_report_companion;

INSERT IGNORE INTO doctors (doctor_id, hospital_id, doctor_name, specialization)
SELECT '31000000-0000-4000-8000-000000000001', p.hospital_id, 'Dr. Ananya Rao', 'Orthopaedics'
FROM patients p JOIN users u ON u.user_id = p.user_id
WHERE p.patient_id = '40000000-0000-4000-8000-000000000001'
  AND u.email = 'aarav.patient@example.test';

UPDATE patients p JOIN users u ON u.user_id = p.user_id
SET p.medical_history = 'Synthetic demo history: clinician-recorded knee osteoarthritis with intermittent knee pain and stiffness. Follow-up for mobility. Routine blood pressure monitoring is also recorded.',
    p.doctor_id = '31000000-0000-4000-8000-000000000001'
WHERE p.patient_id = '40000000-0000-4000-8000-000000000001'
  AND u.email = 'aarav.patient@example.test';

INSERT IGNORE INTO medical_documents
    (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status)
SELECT d.id, p.patient_id, u.user_id, 'LAB_REPORT', d.name, CONCAT('/demo-reports/', d.name),
       DATE_SUB(CURRENT_DATE, INTERVAL d.days_ago DAY), 'PROCESSED'
FROM patients p JOIN users u ON u.user_id = p.user_id
CROSS JOIN (
    SELECT '71000000-0000-4000-8000-000000000001' AS id, 'aarav_knee_followup_1.pdf' AS name, 14 AS days_ago
    UNION ALL
    SELECT '71000000-0000-4000-8000-000000000002', 'aarav_knee_followup_2.pdf', 1
) d
WHERE p.patient_id = '40000000-0000-4000-8000-000000000001'
  AND u.email = 'aarav.patient@example.test';

UPDATE medical_documents d JOIN patients p ON p.patient_id = d.patient_id
JOIN users u ON u.user_id = p.user_id
SET d.file_url = CONCAT('/demo-reports/', d.file_name)
WHERE p.patient_id = '40000000-0000-4000-8000-000000000001'
  AND u.email = 'aarav.patient@example.test'
  AND d.document_id IN ('71000000-0000-4000-8000-000000000001', '71000000-0000-4000-8000-000000000002');

INSERT IGNORE INTO lab_results
    (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status)
SELECT x.id, p.patient_id, d.document_id, x.test_name, x.val, x.unit, x.ref_min, x.ref_max, d.document_date, 'VERIFIED'
FROM patients p JOIN users u ON u.user_id = p.user_id
JOIN (
    SELECT '91000000-0000-4000-8000-000000000001' AS id, '71000000-0000-4000-8000-000000000001' AS doc,
           'C-reactive protein' AS test_name, 4.8 AS val, 'mg/L' AS unit, 0 AS ref_min, 5 AS ref_max
    UNION ALL SELECT '91000000-0000-4000-8000-000000000002', '71000000-0000-4000-8000-000000000001', 'ESR', 22, 'mm/h', 0, 20
    UNION ALL SELECT '91000000-0000-4000-8000-000000000003', '71000000-0000-4000-8000-000000000002', 'C-reactive protein', 3.9, 'mg/L', 0, 5
    UNION ALL SELECT '91000000-0000-4000-8000-000000000004', '71000000-0000-4000-8000-000000000002', 'ESR', 18, 'mm/h', 0, 20
) x ON 1 = 1
JOIN medical_documents d ON d.document_id = x.doc AND d.patient_id = p.patient_id
WHERE p.patient_id = '40000000-0000-4000-8000-000000000001'
  AND u.email = 'aarav.patient@example.test';

INSERT IGNORE INTO health_reports
    (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at)
SELECT x.id, p.patient_id, d.document_id, u.user_id, x.summary, x.lang, 'DOCUMENT_SUMMARY', 'READY',
       TIMESTAMP(d.document_date, '10:00:00')
FROM patients p JOIN users u ON u.user_id = p.user_id
JOIN (
    SELECT 'a1000000-0000-4000-8000-000000000001' AS id, '71000000-0000-4000-8000-000000000001' AS doc,
           'ENGLISH' AS lang, 'Synthetic first follow-up: CRP 4.8 mg/L and ESR 22 mm/h. ESR is above the supplied range of 0–20. Discuss the result with the treating clinician. These tests alone do not diagnose the cause of knee pain.' AS summary
    UNION ALL SELECT 'a1000000-0000-4000-8000-000000000002', '71000000-0000-4000-8000-000000000001', 'HINDI',
           'सिंथेटिक पहली जाँच में CRP 4.8 mg/L और ESR 22 mm/h दर्ज हैं। ESR दी गई सीमा 0–20 से ऊपर है। डॉक्टर से चर्चा करें। इन जाँचों से अकेले घुटने के दर्द का कारण तय नहीं होता।'
    UNION ALL SELECT 'a1000000-0000-4000-8000-000000000003', '71000000-0000-4000-8000-000000000002', 'ENGLISH',
           'Synthetic second follow-up: CRP 3.9 mg/L and ESR 18 mm/h. Both are within the supplied ranges. Review these results alongside knee symptoms with the treating clinician; this is not a diagnosis.'
    UNION ALL SELECT 'a1000000-0000-4000-8000-000000000004', '71000000-0000-4000-8000-000000000002', 'HINDI',
           'सिंथेटिक दूसरी जाँच में CRP 3.9 mg/L और ESR 18 mm/h दर्ज हैं। दोनों दी गई सीमाओं में हैं। घुटने के लक्षणों के साथ डॉक्टर से इन परिणामों पर चर्चा करें। यह निदान नहीं है।'
) x ON 1 = 1
JOIN medical_documents d ON d.document_id = x.doc AND d.patient_id = p.patient_id
WHERE p.patient_id = '40000000-0000-4000-8000-000000000001'
  AND u.email = 'aarav.patient@example.test';
