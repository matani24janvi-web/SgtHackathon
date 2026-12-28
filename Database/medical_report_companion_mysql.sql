-- ============================================================
-- Medical Report Companion & Elderly Medicine Reminders
-- MySQL 8.0.16+ | InnoDB | UTF-8
-- 16 tables + synthetic demo data
-- All people, phone numbers, reports and medicines below are fictional.
-- ============================================================

CREATE DATABASE IF NOT EXISTS medical_report_companion
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medical_report_companion;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS report_share_tokens;
DROP TABLE IF EXISTS report_deliveries;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS dose_logs;
DROP TABLE IF EXISTS medication_schedules;
DROP TABLE IF EXISTS medicines;
DROP TABLE IF EXISTS health_reports;
DROP TABLE IF EXISTS lab_results;
DROP TABLE IF EXISTS document_extractions;
DROP TABLE IF EXISTS medical_documents;
DROP TABLE IF EXISTS emergency_contacts;
DROP TABLE IF EXISTS caregiver_patients;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS hospitals;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Application accounts
CREATE TABLE users (
    user_id CHAR(36) PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('PATIENT','CAREGIVER','HOSPITAL_STAFF') NOT NULL,
    phone_number VARCHAR(20) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- 2. Hospitals
CREATE TABLE hospitals (
    hospital_id CHAR(36) PRIMARY KEY,
    hospital_name VARCHAR(180) NOT NULL,
    address TEXT NULL,
    city VARCHAR(100) NULL,
    phone_number VARCHAR(20) NULL,
    email VARCHAR(190) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Doctors
CREATE TABLE doctors (
    doctor_id CHAR(36) PRIMARY KEY,
    hospital_id CHAR(36) NULL,
    doctor_name VARCHAR(120) NOT NULL,
    specialization VARCHAR(120) NULL,
    phone_number VARCHAR(20) NULL,
    email VARCHAR(190) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_doctors_hospital
      FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_doctors_hospital (hospital_id)
) ENGINE=InnoDB;

-- 4. Patient profiles. user_id can be NULL for caregiver-managed patients.
CREATE TABLE patients (
    patient_id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    date_of_birth DATE NULL,
    gender ENUM('MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY') NULL,
    blood_group VARCHAR(5) NULL,
    medical_history TEXT NULL,
    known_allergies TEXT NULL,
    preferred_language ENUM('ENGLISH','HINDI','MARATHI') NOT NULL DEFAULT 'ENGLISH',
    onboarding_source ENUM('HOSPITAL','CAREGIVER') NOT NULL,
    hospital_id CHAR(36) NULL,
    doctor_id CHAR(36) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_patients_user
      FOREIGN KEY (user_id) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_patients_hospital
      FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_patients_doctor
      FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_patients_name (full_name),
    INDEX idx_patients_hospital (hospital_id),
    INDEX idx_patients_doctor (doctor_id)
) ENGINE=InnoDB;

-- 5. Caregiver-to-patient access and permissions
CREATE TABLE caregiver_patients (
    caregiver_patient_id CHAR(36) PRIMARY KEY,
    caregiver_id CHAR(36) NOT NULL,
    patient_id CHAR(36) NOT NULL,
    relationship VARCHAR(60) NULL,
    permission_level ENUM('VIEW','MANAGE') NOT NULL DEFAULT 'VIEW',
    linked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cp_caregiver
      FOREIGN KEY (caregiver_id) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_cp_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT uq_caregiver_patient UNIQUE (caregiver_id, patient_id),
    INDEX idx_cp_patient (patient_id)
) ENGINE=InnoDB;

-- 6. Emergency contacts
CREATE TABLE emergency_contacts (
    contact_id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    contact_name VARCHAR(120) NOT NULL,
    relationship VARCHAR(60) NULL,
    phone_number VARCHAR(20) NOT NULL,
    priority_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_emergency_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_emergency_patient_priority (patient_id, priority_order)
) ENGINE=InnoDB;

-- 7. Uploaded prescriptions and lab reports
CREATE TABLE medical_documents (
    document_id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    uploaded_by CHAR(36) NOT NULL,
    document_type ENUM('PRESCRIPTION','LAB_REPORT') NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(1000) NOT NULL,
    document_date DATE NULL,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processing_status ENUM('UPLOADED','PROCESSING','PROCESSED','FAILED') NOT NULL DEFAULT 'UPLOADED',
    CONSTRAINT fk_documents_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_documents_uploader
      FOREIGN KEY (uploaded_by) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_documents_patient_date (patient_id, document_date),
    INDEX idx_documents_type_status (document_type, processing_status)
) ENGINE=InnoDB;

-- 8. AI extraction output and human verification state
CREATE TABLE document_extractions (
    extraction_id CHAR(36) PRIMARY KEY,
    document_id CHAR(36) NOT NULL,
    extracted_data JSON NOT NULL,
    confidence_score DECIMAL(5,4) NULL,
    low_confidence_flags JSON NULL,
    verification_status ENUM('PENDING','VERIFIED','CORRECTED','REJECTED') NOT NULL DEFAULT 'PENDING',
    verified_by CHAR(36) NULL,
    verified_at DATETIME NULL,
    extracted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_extractions_document
      FOREIGN KEY (document_id) REFERENCES medical_documents(document_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_extractions_verifier
      FOREIGN KEY (verified_by) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_extractions_document (document_id),
    INDEX idx_extractions_status (verification_status)
) ENGINE=InnoDB;

-- 9. Structured, verified lab values used for trend charts
CREATE TABLE lab_results (
    lab_result_id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    document_id CHAR(36) NOT NULL,
    test_name VARCHAR(120) NOT NULL,
    test_value DECIMAL(12,4) NULL,
    textual_value VARCHAR(120) NULL,
    unit VARCHAR(40) NULL,
    reference_min DECIMAL(12,4) NULL,
    reference_max DECIMAL(12,4) NULL,
    test_date DATE NOT NULL,
    verification_status ENUM('PENDING','VERIFIED','CORRECTED','REJECTED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lab_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_lab_document
      FOREIGN KEY (document_id) REFERENCES medical_documents(document_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_lab_patient_test_date (patient_id, test_name, test_date),
    INDEX idx_lab_verification (verification_status)
) ENGINE=InnoDB;

-- 10. AI-generated or consolidated health reports
CREATE TABLE health_reports (
    report_id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    document_id CHAR(36) NULL,
    generated_by CHAR(36) NULL,
    summary TEXT NOT NULL,
    language ENUM('ENGLISH','HINDI','MARATHI') NOT NULL DEFAULT 'ENGLISH',
    report_url VARCHAR(1000) NULL,
    report_type ENUM('DOCUMENT_SUMMARY','CONSOLIDATED_HEALTH_REPORT') NOT NULL DEFAULT 'DOCUMENT_SUMMARY',
    generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('DRAFT','READY','FAILED') NOT NULL DEFAULT 'READY',
    CONSTRAINT fk_reports_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_reports_document
      FOREIGN KEY (document_id) REFERENCES medical_documents(document_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_reports_generator
      FOREIGN KEY (generated_by) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_reports_patient_date (patient_id, generated_at)
) ENGINE=InnoDB;

-- 11. Confirmed medicines and stock information
CREATE TABLE medicines (
    medicine_id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    document_id CHAR(36) NULL,
    medicine_name VARCHAR(180) NOT NULL,
    dosage VARCHAR(100) NOT NULL,
    instructions TEXT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    total_quantity DECIMAL(10,2) NULL,
    remaining_quantity DECIMAL(10,2) NULL,
    quantity_unit VARCHAR(30) NULL,
    low_stock_threshold DECIMAL(10,2) NULL DEFAULT 5,
    status ENUM('ACTIVE','PAUSED','COMPLETED','DISCONTINUED') NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_medicines_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_medicines_document
      FOREIGN KEY (document_id) REFERENCES medical_documents(document_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_medicines_patient_status (patient_id, status)
) ENGINE=InnoDB;

-- 12. One row per reminder time for a medicine
CREATE TABLE medication_schedules (
    schedule_id CHAR(36) PRIMARY KEY,
    medicine_id CHAR(36) NOT NULL,
    reminder_time TIME NOT NULL,
    frequency ENUM('DAILY','WEEKLY') NOT NULL DEFAULT 'DAILY',
    days_of_week JSON NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_schedules_medicine
      FOREIGN KEY (medicine_id) REFERENCES medicines(medicine_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_schedules_medicine_enabled (medicine_id, is_enabled)
) ENGINE=InnoDB;

-- 13. Dose actions for each scheduled occurrence
CREATE TABLE dose_logs (
    dose_log_id CHAR(36) PRIMARY KEY,
    schedule_id CHAR(36) NOT NULL,
    scheduled_at DATETIME NOT NULL,
    action ENUM('PENDING','TAKEN','SNOOZED','SKIPPED','MISSED') NOT NULL DEFAULT 'PENDING',
    action_at DATETIME NULL,
    snoozed_until DATETIME NULL,
    recorded_by CHAR(36) NULL,
    notes VARCHAR(500) NULL,
    CONSTRAINT fk_dose_schedule
      FOREIGN KEY (schedule_id) REFERENCES medication_schedules(schedule_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_dose_recorder
      FOREIGN KEY (recorded_by) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT uq_schedule_occurrence UNIQUE (schedule_id, scheduled_at),
    INDEX idx_dose_action_time (action, scheduled_at)
) ENGINE=InnoDB;

-- 14. In-app and external notification queue/log
CREATE TABLE notifications (
    notification_id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    recipient_user_id CHAR(36) NULL,
    dose_log_id CHAR(36) NULL,
    notification_type ENUM('MEDICINE_REMINDER','MISSED_DOSE','LOW_STOCK','EMERGENCY','GENERAL') NOT NULL,
    channel ENUM('APP','SMS','WHATSAPP','TELEGRAM') NOT NULL DEFAULT 'APP',
    message TEXT NOT NULL,
    delivery_status ENUM('PENDING','SENT','FAILED','READ') NOT NULL DEFAULT 'PENDING',
    scheduled_at DATETIME NULL,
    sent_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_notifications_recipient
      FOREIGN KEY (recipient_user_id) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_notifications_dose
      FOREIGN KEY (dose_log_id) REFERENCES dose_logs(dose_log_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_notifications_recipient_status (recipient_user_id, delivery_status),
    INDEX idx_notifications_patient_created (patient_id, created_at)
) ENGINE=InnoDB;

-- 15. Delivery of generated reports to assigned hospital/doctor
CREATE TABLE report_deliveries (
    delivery_id CHAR(36) PRIMARY KEY,
    report_id CHAR(36) NOT NULL,
    hospital_id CHAR(36) NOT NULL,
    doctor_id CHAR(36) NOT NULL,
    delivered_by CHAR(36) NULL,
    delivery_status ENUM('PENDING','SENT','RECEIVED','FAILED') NOT NULL DEFAULT 'PENDING',
    delivered_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_deliveries_report
      FOREIGN KEY (report_id) REFERENCES health_reports(report_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_deliveries_hospital
      FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_deliveries_doctor
      FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_deliveries_user
      FOREIGN KEY (delivered_by) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_deliveries_report_status (report_id, delivery_status)
) ENGINE=InnoDB;

-- 16. Expiring/revocable secure QR share links (store token hash, not raw token)
CREATE TABLE report_share_tokens (
    share_id CHAR(36) PRIMARY KEY,
    patient_id CHAR(36) NOT NULL,
    created_by CHAR(36) NOT NULL,
    token_hash CHAR(64) NOT NULL UNIQUE,
    access_type ENUM('HEALTH_REPORT','MEDICATION_ADHERENCE','BOTH') NOT NULL DEFAULT 'HEALTH_REPORT',
    expires_at DATETIME NOT NULL,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_share_patient
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
      ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_share_creator
      FOREIGN KEY (created_by) REFERENCES users(user_id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_share_patient_expiry (patient_id, expires_at, is_revoked)
) ENGINE=InnoDB;

-- ============================================================
-- SYNTHETIC DEMO DATA
-- Fixed UUIDs make the sample relationships easy to understand.
-- Password hashes below are placeholders; replace with hashes
-- generated by your backend's actual password-hashing library.
-- ============================================================

INSERT INTO users
(user_id, full_name, email, password_hash, role, phone_number)
VALUES
('10000000-0000-4000-8000-000000000001', 'Aarav Demo Patient', 'aarav.patient@example.test', 'pbkdf2$210000$RWFzeUNhcmVEZW1vU2FsdA==$9NFqLsen03k+MCw/HIZNfKX7qMbXftwWGsZIIntBzx8=', 'PATIENT', '+910000000001'),
('10000000-0000-4000-8000-000000000002', 'Meera Demo Caregiver', 'meera.caregiver@example.test', '$2b$12$DEMO_PLACEHOLDER_DO_NOT_USE', 'CAREGIVER', '+910000000002'),
('10000000-0000-4000-8000-000000000003', 'Demo Hospital Staff', 'staff@demo-hospital.example.test', '$2b$12$DEMO_PLACEHOLDER_DO_NOT_USE', 'HOSPITAL_STAFF', '+910000000003'),
('10000000-0000-4000-8000-000000000004', 'Rohan Demo Caregiver', 'rohan.caregiver@example.test', '$2b$12$DEMO_PLACEHOLDER_DO_NOT_USE', 'CAREGIVER', '+910000000004');

INSERT INTO hospitals
(hospital_id, hospital_name, address, city, phone_number, email)
VALUES
('20000000-0000-4000-8000-000000000001', 'Sunrise Demo Hospital', '101 Sample Road, Demo Area', 'Mumbai', '+910000000010', 'contact@sunrise-demo.example.test');

INSERT INTO doctors
(doctor_id, hospital_id, doctor_name, specialization, phone_number, email)
VALUES
('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Dr. Kavita Sharma', 'General Medicine', '+910000000011', 'kavita@sunrise-demo.example.test'),
('30000000-0000-4000-8000-000000000002', NULL, 'Dr. Neel Desai', 'Cardiology', '+910000000012', 'neel.desai@example.test');

-- Patient 1: hospital-onboarded and has a patient login.
-- Patient 2: caregiver-created; no patient login and no hospital dependency.
INSERT INTO patients
(patient_id, user_id, full_name, date_of_birth, gender, blood_group,
 medical_history, known_allergies, preferred_language, onboarding_source,
 hospital_id, doctor_id)
VALUES
('40000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000001',
 'Aarav Demo Patient', '1952-04-12', 'MALE', 'B+',
 'Synthetic demo history: routine blood pressure monitoring.',
 'No known allergies recorded in this synthetic profile.',
 'HINDI', 'HOSPITAL',
 '20000000-0000-4000-8000-000000000001',
 '30000000-0000-4000-8000-000000000001'),
('40000000-0000-4000-8000-000000000002',
 NULL,
 'Savitri Demo Patient', '1948-09-21', 'FEMALE', 'O+',
 'Synthetic demo history: routine wellness follow-up.',
 'Synthetic demo profile: penicillin allergy reported.',
 'MARATHI', 'CAREGIVER',
 NULL,
 '30000000-0000-4000-8000-000000000002');

INSERT INTO caregiver_patients
(caregiver_patient_id, caregiver_id, patient_id, relationship, permission_level)
VALUES
('50000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000001',
 'Daughter', 'MANAGE'),
('50000000-0000-4000-8000-000000000002',
 '10000000-0000-4000-8000-000000000004',
 '40000000-0000-4000-8000-000000000002',
 'Son', 'MANAGE');

INSERT INTO emergency_contacts
(contact_id, patient_id, contact_name, relationship, phone_number, priority_order)
VALUES
('60000000-0000-4000-8000-000000000001',
 '40000000-0000-4000-8000-000000000001',
 'Demo Family Contact', 'Family member', '+910000000021', 1),
('60000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000002',
 'Demo Neighbour Contact', 'Neighbour', '+910000000022', 1);

INSERT INTO medical_documents
(document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status)
VALUES
('70000000-0000-4000-8000-000000000001',
 '40000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000001',
 'LAB_REPORT', 'aarav_demo_lab_report.pdf',
 'https://example.test/synthetic/aarav_demo_lab_report.pdf', '2026-12-10', 'PROCESSED'),
('70000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000001',
 'PRESCRIPTION', 'aarav_demo_prescription.pdf',
 'https://example.test/synthetic/aarav_demo_prescription.pdf', '2026-12-11', 'PROCESSED'),
('70000000-0000-4000-8000-000000000003',
 '40000000-0000-4000-8000-000000000002',
 '10000000-0000-4000-8000-000000000004',
 'LAB_REPORT', 'savitri_demo_lab_report.pdf',
 'https://example.test/synthetic/savitri_demo_lab_report.pdf', '2026-12-12', 'PROCESSED');

INSERT INTO document_extractions
(extraction_id, document_id, extracted_data, confidence_score, low_confidence_flags,
 verification_status, verified_by, verified_at)
VALUES
('80000000-0000-4000-8000-000000000001',
 '70000000-0000-4000-8000-000000000001',
 JSON_OBJECT('tests', JSON_ARRAY(
   JSON_OBJECT('name','Haemoglobin','value',13.4,'unit','g/dL','reference_range','13.0-17.0'),
   JSON_OBJECT('name','Fasting Glucose','value',108,'unit','mg/dL','reference_range','70-100')
 )),
 0.9820, JSON_ARRAY(),
 'VERIFIED', '10000000-0000-4000-8000-000000000001', '2026-12-10 11:30:00'),
('80000000-0000-4000-8000-000000000002',
 '70000000-0000-4000-8000-000000000002',
 JSON_OBJECT('medicines', JSON_ARRAY(
   JSON_OBJECT('name','Demo Medicine A','dosage','1 tablet','timing','Morning')
 )),
 0.9100, JSON_ARRAY('Confirm timing with the original prescription'),
 'CORRECTED', '10000000-0000-4000-8000-000000000001', '2026-12-11 10:15:00'),
('80000000-0000-4000-8000-000000000003',
 '70000000-0000-4000-8000-000000000003',
 JSON_OBJECT('tests', JSON_ARRAY(
   JSON_OBJECT('name','Total Cholesterol','value',186,'unit','mg/dL','reference_range','Below 200')
 )),
 0.7600, JSON_ARRAY('One value should be checked against the uploaded image'),
 'PENDING', NULL, NULL);

INSERT INTO lab_results
(lab_result_id, patient_id, document_id, test_name, test_value, textual_value, unit,
 reference_min, reference_max, test_date, verification_status)
VALUES
('90000000-0000-4000-8000-000000000001',
 '40000000-0000-4000-8000-000000000001',
 '70000000-0000-4000-8000-000000000001',
 'Fasting Glucose', 108.0000, NULL, 'mg/dL', 70.0000, 100.0000, '2026-12-10', 'VERIFIED'),
('90000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000001',
 '70000000-0000-4000-8000-000000000001',
 'Haemoglobin', 13.4000, NULL, 'g/dL', 13.0000, 17.0000, '2026-12-10', 'VERIFIED'),
('90000000-0000-4000-8000-000000000003',
 '40000000-0000-4000-8000-000000000002',
 '70000000-0000-4000-8000-000000000003',
 'Total Cholesterol', 186.0000, NULL, 'mg/dL', NULL, 200.0000, '2026-12-12', 'PENDING');

INSERT INTO health_reports
(report_id, patient_id, document_id, generated_by, summary, language, report_url, report_type, status)
VALUES
('a0000000-0000-4000-8000-000000000001',
 '40000000-0000-4000-8000-000000000001',
 '70000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000001',
 'Synthetic demo summary: fasting glucose is slightly above the supplied reference range. Discuss the result with the treating doctor; this summary is not a diagnosis.',
 'HINDI', 'https://example.test/synthetic/aarav_summary.pdf', 'DOCUMENT_SUMMARY', 'READY'),
('a0000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000002',
 NULL,
 '10000000-0000-4000-8000-000000000004',
 'Synthetic consolidated report for demonstration. Review pending extracted values before relying on them.',
 'MARATHI', 'https://example.test/synthetic/savitri_health_report.pdf', 'CONSOLIDATED_HEALTH_REPORT', 'READY');

INSERT INTO medicines
(medicine_id, patient_id, document_id, medicine_name, dosage, instructions,
 start_date, end_date, total_quantity, remaining_quantity, quantity_unit, low_stock_threshold, status)
VALUES
('b0000000-0000-4000-8000-000000000001',
 '40000000-0000-4000-8000-000000000001',
 '70000000-0000-4000-8000-000000000002',
 'Demo Medicine A', '1 tablet', 'Synthetic demo instruction; follow the verified prescription.',
 '2026-12-11', '2027-01-10', 60, 42, 'tablets', 10, 'ACTIVE'),
('b0000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000002',
 NULL,
 'Demo Medicine B', '1 capsule', 'Synthetic demo entry; verify against the clinician-provided prescription.',
 '2026-12-12', NULL, 30, 8, 'capsules', 5, 'ACTIVE');

INSERT INTO medication_schedules
(schedule_id, medicine_id, reminder_time, frequency, days_of_week, is_enabled)
VALUES
('c0000000-0000-4000-8000-000000000001',
 'b0000000-0000-4000-8000-000000000001', '08:00:00', 'DAILY', NULL, TRUE),
('c0000000-0000-4000-8000-000000000002',
 'b0000000-0000-4000-8000-000000000001', '20:00:00', 'DAILY', NULL, TRUE),
('c0000000-0000-4000-8000-000000000003',
 'b0000000-0000-4000-8000-000000000002', '09:00:00', 'DAILY', NULL, TRUE);

INSERT INTO dose_logs
(dose_log_id, schedule_id, scheduled_at, action, action_at, snoozed_until, recorded_by, notes)
VALUES
('d0000000-0000-4000-8000-000000000001',
 'c0000000-0000-4000-8000-000000000001', '2026-12-28 08:00:00',
 'TAKEN', '2026-12-28 08:05:00', NULL,
 '10000000-0000-4000-8000-000000000001', 'Synthetic demo dose marked taken.'),
('d0000000-0000-4000-8000-000000000002',
 'c0000000-0000-4000-8000-000000000002', '2026-12-28 20:00:00',
 'PENDING', NULL, NULL, NULL, 'Synthetic upcoming dose.'),
('d0000000-0000-4000-8000-000000000003',
 'c0000000-0000-4000-8000-000000000003', '2026-12-28 09:00:00',
 'SNOOZED', '2026-12-28 09:02:00', '2026-12-28 09:17:00',
 '10000000-0000-4000-8000-000000000004', 'Synthetic caregiver snooze example.');

INSERT INTO notifications
(notification_id, patient_id, recipient_user_id, dose_log_id, notification_type, channel,
 message, delivery_status, scheduled_at, sent_at)
VALUES
('e0000000-0000-4000-8000-000000000001',
 '40000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000001',
 'd0000000-0000-4000-8000-000000000001',
 'MEDICINE_REMINDER', 'APP',
 'Demo: your morning medicine reminder. Please follow your verified prescription.',
 'SENT', '2026-12-28 08:00:00', '2026-12-28 08:00:02'),
('e0000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000002',
 '10000000-0000-4000-8000-000000000004',
 NULL,
 'LOW_STOCK', 'WHATSAPP',
 'DEMO ONLY: medicine stock is approaching the configured threshold.',
 'PENDING', '2026-12-28 09:30:00', NULL),
('e0000000-0000-4000-8000-000000000003',
 '40000000-0000-4000-8000-000000000002',
 '10000000-0000-4000-8000-000000000004',
 'd0000000-0000-4000-8000-000000000003',
 'MISSED_DOSE', 'SMS',
 'DEMO ONLY: a medicine dose needs attention. Check the patient dashboard.',
 'PENDING', '2026-12-28 09:20:00', NULL);

INSERT INTO report_deliveries
(delivery_id, report_id, hospital_id, doctor_id, delivered_by, delivery_status, delivered_at)
VALUES
('f0000000-0000-4000-8000-000000000001',
 'a0000000-0000-4000-8000-000000000001',
 '20000000-0000-4000-8000-000000000001',
 '30000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000003',
 'SENT', '2026-12-12 12:00:00');

INSERT INTO report_share_tokens
(share_id, patient_id, created_by, token_hash, access_type, expires_at, is_revoked)
VALUES
('11000000-0000-4000-8000-000000000001',
 '40000000-0000-4000-8000-000000000001',
 '10000000-0000-4000-8000-000000000001',
 SHA2('synthetic-demo-share-token-001', 256),
 'HEALTH_REPORT', '2027-01-15 23:59:59', FALSE),
('11000000-0000-4000-8000-000000000002',
 '40000000-0000-4000-8000-000000000002',
 '10000000-0000-4000-8000-000000000004',
 SHA2('synthetic-demo-share-token-002', 256),
 'BOTH', '2027-01-10 23:59:59', FALSE);

-- ============================================================
-- QUICK VERIFICATION: should return 16 table names and counts.
-- ============================================================
SHOW TABLES;

SELECT 'users' AS table_name, COUNT(*) AS rows_count FROM users
UNION ALL SELECT 'hospitals', COUNT(*) FROM hospitals
UNION ALL SELECT 'doctors', COUNT(*) FROM doctors
UNION ALL SELECT 'patients', COUNT(*) FROM patients
UNION ALL SELECT 'caregiver_patients', COUNT(*) FROM caregiver_patients
UNION ALL SELECT 'emergency_contacts', COUNT(*) FROM emergency_contacts
UNION ALL SELECT 'medical_documents', COUNT(*) FROM medical_documents
UNION ALL SELECT 'document_extractions', COUNT(*) FROM document_extractions
UNION ALL SELECT 'lab_results', COUNT(*) FROM lab_results
UNION ALL SELECT 'health_reports', COUNT(*) FROM health_reports
UNION ALL SELECT 'medicines', COUNT(*) FROM medicines
UNION ALL SELECT 'medication_schedules', COUNT(*) FROM medication_schedules
UNION ALL SELECT 'dose_logs', COUNT(*) FROM dose_logs
UNION ALL SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL SELECT 'report_deliveries', COUNT(*) FROM report_deliveries
UNION ALL SELECT 'report_share_tokens', COUNT(*) FROM report_share_tokens;
