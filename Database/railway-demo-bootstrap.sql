-- Select the target database first. No tables are dropped.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS users (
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

CREATE TABLE IF NOT EXISTS hospitals (
    hospital_id CHAR(36) PRIMARY KEY,
    hospital_name VARCHAR(180) NOT NULL,
    address TEXT NULL,
    city VARCHAR(100) NULL,
    phone_number VARCHAR(20) NULL,
    email VARCHAR(190) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS doctors (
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

CREATE TABLE IF NOT EXISTS patients (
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

CREATE TABLE IF NOT EXISTS caregiver_patients (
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

CREATE TABLE IF NOT EXISTS emergency_contacts (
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

CREATE TABLE IF NOT EXISTS medical_documents (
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

CREATE TABLE IF NOT EXISTS document_extractions (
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

CREATE TABLE IF NOT EXISTS lab_results (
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

CREATE TABLE IF NOT EXISTS health_reports (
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

CREATE TABLE IF NOT EXISTS medicines (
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

CREATE TABLE IF NOT EXISTS medication_schedules (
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

CREATE TABLE IF NOT EXISTS dose_logs (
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

CREATE TABLE IF NOT EXISTS notifications (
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

CREATE TABLE IF NOT EXISTS report_deliveries (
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

CREATE TABLE IF NOT EXISTS report_share_tokens (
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

CREATE TABLE IF NOT EXISTS notification_preferences (
    patient_id CHAR(36) PRIMARY KEY,
    sms_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    telegram_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reminder_dispatches (
    patient_id CHAR(36) NOT NULL,
    reminder_date DATE NOT NULL,
    reminder_time TIME NOT NULL,
    channel VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL,
    provider_sid VARCHAR(64) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (patient_id, reminder_date, reminder_time, channel),
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS shared_report_links (
    share_id CHAR(36) PRIMARY KEY,
    report_id CHAR(36) NOT NULL,
    FOREIGN KEY (share_id) REFERENCES report_share_tokens(share_id) ON DELETE CASCADE,
    FOREIGN KEY (report_id) REFERENCES health_reports(report_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS community_posts (
    post_id CHAR(36) PRIMARY KEY,
    caregiver_id CHAR(36) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (caregiver_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- Synthetic demo data. Existing records are preserved. Run after the base schema.

START TRANSACTION;
INSERT INTO users (user_id, full_name, email, password_hash, role) VALUES ('7a02badc-f5b1-5570-8648-95af78225850', 'Yami Khan', 'yami.khan@example.test', 'pbkdf2$210000$EWAM95ek+cLp/q9gobrkug==$Q2U0Pa+sAysxTxTZqNXWCp1ybv/8q7r0SQg/lBiMejU=', 'CAREGIVER') ON DUPLICATE KEY UPDATE user_id = user_id;
INSERT INTO hospitals (hospital_id, hospital_name, city) VALUES ('bf536e15-da1a-5523-bd14-43c0a3213bd9', 'EasyCare Demo Hospital', 'Pune') ON DUPLICATE KEY UPDATE hospital_id = hospital_id;
INSERT INTO doctors (doctor_id, hospital_id, doctor_name, specialization) VALUES ('40767fc5-2d5f-57db-846c-d175533f2f43', 'bf536e15-da1a-5523-bd14-43c0a3213bd9', 'Dr. Neha Demo', 'General Medicine') ON DUPLICATE KEY UPDATE doctor_id = doctor_id;
INSERT INTO users (user_id, full_name, email, password_hash, role) VALUES ('06b8111c-0c49-53a2-84fd-da1c823d5414', 'Suhani Shah', 'suhani.shah@example.test', 'pbkdf2$210000$dP/u4ym6vsVzWZxxj26F/g==$m07cWiWPyre90tGhGJTPgRvtHBX74tiHJm5V7BYjCLE=', 'PATIENT') ON DUPLICATE KEY UPDATE user_id = user_id;
INSERT INTO patients (patient_id, user_id, full_name, date_of_birth, gender, blood_group, medical_history, known_allergies, preferred_language, onboarding_source, hospital_id, doctor_id) VALUES ('a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '06b8111c-0c49-53a2-84fd-da1c823d5414', 'Suhani Shah', '1980-06-12', 'FEMALE', 'B+', 'Synthetic history: type 2 diabetes follow-up and blood pressure monitoring.', 'No allergies recorded in this synthetic profile.', 'ENGLISH', 'CAREGIVER', 'bf536e15-da1a-5523-bd14-43c0a3213bd9', '40767fc5-2d5f-57db-846c-d175533f2f43') ON DUPLICATE KEY UPDATE patient_id = patient_id;
INSERT INTO caregiver_patients (caregiver_patient_id, caregiver_id, patient_id, relationship, permission_level) VALUES ('b113aef1-750d-599e-bfe6-c16c1c77f495', '7a02badc-f5b1-5570-8648-95af78225850', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'Family caregiver', 'MANAGE') ON DUPLICATE KEY UPDATE caregiver_patient_id = caregiver_patient_id;
INSERT INTO emergency_contacts (contact_id, patient_id, contact_name, relationship, phone_number, priority_order) VALUES ('42dc6db1-2e42-5dac-8672-cf0eae998f41', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'Yami Khan', 'Family caregiver', '+910000000001', 1) ON DUPLICATE KEY UPDATE contact_id = contact_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('362d42c3-aaaf-5233-8dea-5f43f5dfda6a', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'suhani_followup_1.pdf', '/demo-reports/suhani_followup_1.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('c37f4596-0cff-5776-bb8b-0612c97281fd', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '362d42c3-aaaf-5233-8dea-5f43f5dfda6a', 'Fasting Blood Sugar', 146, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('ebade8a8-de1c-545e-86ae-ec58fa2280ae', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '362d42c3-aaaf-5233-8dea-5f43f5dfda6a', 'HbA1c', 7.2, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('e2c3db85-c5b7-5968-a084-dbb4d3cd84f4', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '362d42c3-aaaf-5233-8dea-5f43f5dfda6a', 'Systolic BP', 138, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('f92a5e83-7701-5a2a-b969-239e915f2ca1', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '362d42c3-aaaf-5233-8dea-5f43f5dfda6a', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 146 mg/dL; HbA1c 7.2 %; Systolic BP 138 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('f3a43cf5-7a3d-5c31-a554-f17c91d4cdc2', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'suhani_followup_2.pdf', '/demo-reports/suhani_followup_2.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('6fc68d11-300a-523a-9c19-9dfb38e47d4e', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'f3a43cf5-7a3d-5c31-a554-f17c91d4cdc2', 'Fasting Blood Sugar', 132, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('b85a2c7c-0752-5d18-ab9e-12bc6877e4ef', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'f3a43cf5-7a3d-5c31-a554-f17c91d4cdc2', 'HbA1c', 6.9, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('d8798370-bbc7-511a-8326-5f4d8f3323f6', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'f3a43cf5-7a3d-5c31-a554-f17c91d4cdc2', 'Systolic BP', 132, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('34fd0878-f44a-58ce-9689-0385d1b9978d', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'f3a43cf5-7a3d-5c31-a554-f17c91d4cdc2', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 132 mg/dL; HbA1c 6.9 %; Systolic BP 132 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('517c950f-bc7d-5b6b-8fcc-08849193b1b9', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'suhani_followup_3.pdf', '/demo-reports/suhani_followup_3.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('58138abc-941c-54d4-9421-8ed0298e72ff', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '517c950f-bc7d-5b6b-8fcc-08849193b1b9', 'Fasting Blood Sugar', 119, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('3475a67b-fafc-5140-9ea9-137b2af953ee', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '517c950f-bc7d-5b6b-8fcc-08849193b1b9', 'HbA1c', 6.5, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('bac2faf6-8658-5af5-b381-0a5f49d337f2', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '517c950f-bc7d-5b6b-8fcc-08849193b1b9', 'Systolic BP', 126, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('9ca2d924-33c1-5320-8df9-f837363d5cf2', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', '517c950f-bc7d-5b6b-8fcc-08849193b1b9', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 119 mg/dL; HbA1c 6.5 %; Systolic BP 126 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medicines (medicine_id, patient_id, medicine_name, dosage, instructions, start_date, total_quantity, remaining_quantity, quantity_unit, status) VALUES ('4b045b0f-0842-5c4a-ba32-3b0c1b1d50c7', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'Metformin', '500 mg', 'Synthetic recorded schedule; follow clinician instructions.', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 60, 12, 'units', 'ACTIVE') ON DUPLICATE KEY UPDATE medicine_id = medicine_id;
INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency, is_enabled) VALUES ('6254fb9f-0733-5916-aab7-a1a277f5054e', '4b045b0f-0842-5c4a-ba32-3b0c1b1d50c7', '08:00:00', 'DAILY', 1) ON DUPLICATE KEY UPDATE schedule_id = schedule_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('ef63f321-0c73-50b5-b0d6-65b071a55bb0', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('a8ba35b5-12f3-5765-afa0-9dad18bf8f49', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('def9bf7f-5093-571d-83d6-d325196b8ad8', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('d657a306-f901-595b-a415-c7db8ec0f557', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('fc38c85c-1a2c-5db1-9f33-feb53dc14993', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), '08:00:00'), 'MISSED', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('56c14f0b-99da-503b-bdbe-dfd1b0e14d7d', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('72da1c37-65a3-5d17-87fa-16f8b63b80bf', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action) VALUES ('ed0399b7-15bd-5eeb-8f9d-d497756da525', '6254fb9f-0733-5916-aab7-a1a277f5054e', TIMESTAMP(CURRENT_DATE, '08:00:00'), 'PENDING') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO medicines (medicine_id, patient_id, medicine_name, dosage, instructions, start_date, total_quantity, remaining_quantity, quantity_unit, status) VALUES ('5cf74590-d9d8-5aec-ae19-a4dbe19634f9', 'a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 'Amlodipine', '5 mg', 'Synthetic recorded schedule; follow clinician instructions.', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 60, 17, 'units', 'ACTIVE') ON DUPLICATE KEY UPDATE medicine_id = medicine_id;
INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency, is_enabled) VALUES ('c216126b-234e-5475-8e15-c396a4bb2091', '5cf74590-d9d8-5aec-ae19-a4dbe19634f9', '20:00:00', 'DAILY', 1) ON DUPLICATE KEY UPDATE schedule_id = schedule_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('74d19927-79c7-5a59-ae94-730689de15a3', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('32c87984-d317-58ab-a038-621a698f44e4', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('5f743c18-3a45-572e-af20-d7a30d85df44', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), '20:00:00'), 'SKIPPED', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('52f7668f-34dc-5791-bc0a-861f3e3724cc', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('b94952dd-b044-540c-b876-c08ef6148c41', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('a59b183e-4a14-5572-a503-05026487297a', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('be75f403-64cd-5e6c-9783-3f9213d90d36', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action) VALUES ('5aa43e3f-63ba-51dd-ad1e-776f65f256a4', 'c216126b-234e-5475-8e15-c396a4bb2091', TIMESTAMP(CURRENT_DATE, '20:00:00'), 'PENDING') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO notification_preferences (patient_id, sms_enabled, whatsapp_enabled, telegram_enabled) VALUES ('a3c7a6f6-75f8-5874-a6bb-ee95dbab421b', 0, 0, 0) ON DUPLICATE KEY UPDATE patient_id = patient_id;
INSERT INTO users (user_id, full_name, email, password_hash, role) VALUES ('b1644555-b223-5119-93ff-fc2c08b183b6', 'Meera Shah', 'meera.shah@example.test', 'pbkdf2$210000$eQWVSv2DI3IkighZ2vIAfg==$wwfqVonK/ZH9vAJGxUHwdUPIPK9idEZJ0vhZ+uOBw+w=', 'PATIENT') ON DUPLICATE KEY UPDATE user_id = user_id;
INSERT INTO patients (patient_id, user_id, full_name, date_of_birth, gender, blood_group, medical_history, known_allergies, preferred_language, onboarding_source, hospital_id, doctor_id) VALUES ('6458d6fa-b426-58f7-8a90-f68153d02c0d', 'b1644555-b223-5119-93ff-fc2c08b183b6', 'Meera Shah', '1957-09-21', 'FEMALE', 'O+', 'Synthetic history: hypertension follow-up and intermittent knee stiffness.', 'No allergies recorded in this synthetic profile.', 'ENGLISH', 'CAREGIVER', 'bf536e15-da1a-5523-bd14-43c0a3213bd9', '40767fc5-2d5f-57db-846c-d175533f2f43') ON DUPLICATE KEY UPDATE patient_id = patient_id;
INSERT INTO caregiver_patients (caregiver_patient_id, caregiver_id, patient_id, relationship, permission_level) VALUES ('efc3b716-3ff6-516f-a2ec-45edb261b91d', '7a02badc-f5b1-5570-8648-95af78225850', '6458d6fa-b426-58f7-8a90-f68153d02c0d', 'Family caregiver', 'MANAGE') ON DUPLICATE KEY UPDATE caregiver_patient_id = caregiver_patient_id;
INSERT INTO emergency_contacts (contact_id, patient_id, contact_name, relationship, phone_number, priority_order) VALUES ('501a0bae-753d-51c2-9225-1ba303c060e4', '6458d6fa-b426-58f7-8a90-f68153d02c0d', 'Yami Khan', 'Family caregiver', '+910000000001', 1) ON DUPLICATE KEY UPDATE contact_id = contact_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('7576c4f4-d61a-524c-925c-123b893e2222', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'meera_followup_1.pdf', '/demo-reports/meera_followup_1.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('aa76c750-98fd-5480-8e73-6c361fb04739', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '7576c4f4-d61a-524c-925c-123b893e2222', 'Fasting Blood Sugar', 105, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('8019cc25-073a-597b-8ecc-08fe063e1b96', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '7576c4f4-d61a-524c-925c-123b893e2222', 'HbA1c', 5.8, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('109c18dc-bdeb-5b02-99b5-58b727f49e34', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '7576c4f4-d61a-524c-925c-123b893e2222', 'Systolic BP', 148, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('9723d3d2-e66a-5722-9c72-88b370d243b4', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '7576c4f4-d61a-524c-925c-123b893e2222', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 105 mg/dL; HbA1c 5.8 %; Systolic BP 148 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('4fa69b56-7a42-5c6c-a3e1-e30ecec62e9c', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'meera_followup_2.pdf', '/demo-reports/meera_followup_2.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('51320246-db7f-5513-b8fc-6a224ac0474f', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '4fa69b56-7a42-5c6c-a3e1-e30ecec62e9c', 'Fasting Blood Sugar', 101, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('e93a4a9e-ca98-56bc-9057-b7d7434bf6e9', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '4fa69b56-7a42-5c6c-a3e1-e30ecec62e9c', 'HbA1c', 5.7, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('b2245fc2-c226-5a93-8266-231cdd5da8ab', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '4fa69b56-7a42-5c6c-a3e1-e30ecec62e9c', 'Systolic BP', 140, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('d366fc8c-5c4e-5105-bb00-2f4f0e174187', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '4fa69b56-7a42-5c6c-a3e1-e30ecec62e9c', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 101 mg/dL; HbA1c 5.7 %; Systolic BP 140 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('089624dc-a996-5a85-89d3-ac36b587c018', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'meera_followup_3.pdf', '/demo-reports/meera_followup_3.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('22a3e22e-8632-586d-b6a7-aff638c51c97', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '089624dc-a996-5a85-89d3-ac36b587c018', 'Fasting Blood Sugar', 98, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('48376802-7a6d-570f-93e5-a9f7b2a16f13', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '089624dc-a996-5a85-89d3-ac36b587c018', 'HbA1c', 5.6, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('a22fa22b-f6f2-5abc-b409-6975f64ec01b', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '089624dc-a996-5a85-89d3-ac36b587c018', 'Systolic BP', 134, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('ddf3a874-fc18-523b-9c40-80ebe8314c87', '6458d6fa-b426-58f7-8a90-f68153d02c0d', '089624dc-a996-5a85-89d3-ac36b587c018', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 98 mg/dL; HbA1c 5.6 %; Systolic BP 134 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medicines (medicine_id, patient_id, medicine_name, dosage, instructions, start_date, total_quantity, remaining_quantity, quantity_unit, status) VALUES ('8e14261d-4911-5ca7-9714-7856ff1d20bc', '6458d6fa-b426-58f7-8a90-f68153d02c0d', 'Amlodipine', '5 mg', 'Synthetic recorded schedule; follow clinician instructions.', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 60, 12, 'units', 'ACTIVE') ON DUPLICATE KEY UPDATE medicine_id = medicine_id;
INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency, is_enabled) VALUES ('eb3eedb1-df09-564d-95da-534826a7884c', '8e14261d-4911-5ca7-9714-7856ff1d20bc', '08:00:00', 'DAILY', 1) ON DUPLICATE KEY UPDATE schedule_id = schedule_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('05610f0c-a0cb-576f-9db1-dcf622a3a9cf', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('95ea29d1-fee8-5d0c-9677-8a802ed3b2f1', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('39e85732-d4d7-514c-a18a-d2eb025036c0', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('dcb4465f-0c27-5412-b067-03266fc868e1', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('18404705-267a-5d64-9646-162e0f703372', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), '08:00:00'), 'MISSED', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('d3edb384-a6e3-58b1-9613-b9eec4fae81f', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('27c24352-2082-5295-8a24-fbe20f6a2c41', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action) VALUES ('96434dfa-bc9b-5efe-8e6c-4b2ddfb712b5', 'eb3eedb1-df09-564d-95da-534826a7884c', TIMESTAMP(CURRENT_DATE, '08:00:00'), 'PENDING') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO medicines (medicine_id, patient_id, medicine_name, dosage, instructions, start_date, total_quantity, remaining_quantity, quantity_unit, status) VALUES ('69235bef-ef2e-55c0-8523-90432913ead6', '6458d6fa-b426-58f7-8a90-f68153d02c0d', 'Vitamin D', '1000 IU', 'Synthetic recorded schedule; follow clinician instructions.', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 60, 17, 'units', 'ACTIVE') ON DUPLICATE KEY UPDATE medicine_id = medicine_id;
INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency, is_enabled) VALUES ('ccf0e679-3605-52a5-b69e-8e64524b6ac8', '69235bef-ef2e-55c0-8523-90432913ead6', '20:00:00', 'DAILY', 1) ON DUPLICATE KEY UPDATE schedule_id = schedule_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('efed5f04-ccb1-5489-8bf1-15e01da326d3', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('9821c4a3-142c-5098-938b-2e9a72917a66', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('8824b224-7925-5f8f-998d-b50db082e06d', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), '20:00:00'), 'SKIPPED', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('cd78e2ad-cb58-52c6-b7e9-20fcf7a9bfc4', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('d923e4e9-4e7e-5d97-8c1e-7868a46c55bf', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('bb0926e9-c372-5c3f-852e-89b9f5e72e50', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('47658254-75a7-5f97-9ff2-a02d56e34dd0', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action) VALUES ('ea71a170-9e4c-5550-978f-ce0f7dd7efc4', 'ccf0e679-3605-52a5-b69e-8e64524b6ac8', TIMESTAMP(CURRENT_DATE, '20:00:00'), 'PENDING') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO notification_preferences (patient_id, sms_enabled, whatsapp_enabled, telegram_enabled) VALUES ('6458d6fa-b426-58f7-8a90-f68153d02c0d', 0, 0, 0) ON DUPLICATE KEY UPDATE patient_id = patient_id;
INSERT INTO users (user_id, full_name, email, password_hash, role) VALUES ('7f62ac48-097c-5432-98ca-e0a4d77420de', 'Rajesh Shah', 'rajesh.shah@example.test', 'pbkdf2$210000$Tc4CYnghYt2+d3E0QlD7mA==$ja19xDJ0dSzNC4rQ/17iuCT8xIAisnmmqFctXsgUaXM=', 'PATIENT') ON DUPLICATE KEY UPDATE user_id = user_id;
INSERT INTO patients (patient_id, user_id, full_name, date_of_birth, gender, blood_group, medical_history, known_allergies, preferred_language, onboarding_source, hospital_id, doctor_id) VALUES ('a3bb2936-706a-5d27-b2c8-96c60bc3f977', '7f62ac48-097c-5432-98ca-e0a4d77420de', 'Rajesh Shah', '1954-03-08', 'MALE', 'A+', 'Synthetic history: type 2 diabetes and lipid monitoring.', 'No allergies recorded in this synthetic profile.', 'ENGLISH', 'CAREGIVER', 'bf536e15-da1a-5523-bd14-43c0a3213bd9', '40767fc5-2d5f-57db-846c-d175533f2f43') ON DUPLICATE KEY UPDATE patient_id = patient_id;
INSERT INTO caregiver_patients (caregiver_patient_id, caregiver_id, patient_id, relationship, permission_level) VALUES ('14077ba2-90a0-58f2-bc53-07cd9fb9114b', '7a02badc-f5b1-5570-8648-95af78225850', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'Family caregiver', 'MANAGE') ON DUPLICATE KEY UPDATE caregiver_patient_id = caregiver_patient_id;
INSERT INTO emergency_contacts (contact_id, patient_id, contact_name, relationship, phone_number, priority_order) VALUES ('f186c9b2-19c5-5267-934f-46b7cadff957', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'Yami Khan', 'Family caregiver', '+910000000001', 1) ON DUPLICATE KEY UPDATE contact_id = contact_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('1ffcdc82-716e-564e-95a7-b9de65d00d78', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'rajesh_followup_1.pdf', '/demo-reports/rajesh_followup_1.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('ad4e6eab-526c-5f8f-b954-ba1f4714ee43', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '1ffcdc82-716e-564e-95a7-b9de65d00d78', 'Fasting Blood Sugar', 158, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('d6c880cb-dd3d-5a52-ad4b-058f2575f8ba', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '1ffcdc82-716e-564e-95a7-b9de65d00d78', 'HbA1c', 7.8, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('e7fa2bfc-9854-5fed-a102-a12c3cab6c56', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '1ffcdc82-716e-564e-95a7-b9de65d00d78', 'Systolic BP', 142, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('9e6d3149-40a9-5911-a2a6-aecf7a329251', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '1ffcdc82-716e-564e-95a7-b9de65d00d78', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 158 mg/dL; HbA1c 7.8 %; Systolic BP 142 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('e51bc290-6406-5eb6-9f5b-692869177316', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'rajesh_followup_2.pdf', '/demo-reports/rajesh_followup_2.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('ec510827-dc7d-5e9c-aba0-cbc053944282', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'e51bc290-6406-5eb6-9f5b-692869177316', 'Fasting Blood Sugar', 143, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('553e0e76-daaa-5eb1-9165-0fc88c013fb8', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'e51bc290-6406-5eb6-9f5b-692869177316', 'HbA1c', 7.4, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('1f164501-fde6-5ceb-9008-ac22ead8290c', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'e51bc290-6406-5eb6-9f5b-692869177316', 'Systolic BP', 136, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('68608f23-875d-5734-a56e-5dfd6d2c8cb8', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'e51bc290-6406-5eb6-9f5b-692869177316', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 143 mg/dL; HbA1c 7.4 %; Systolic BP 136 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medical_documents (document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status) VALUES ('44c22569-dec2-50a3-a5ea-53751492dcee', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '7a02badc-f5b1-5570-8648-95af78225850', 'LAB_REPORT', 'rajesh_followup_3.pdf', '/demo-reports/rajesh_followup_3.pdf', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'PROCESSED') ON DUPLICATE KEY UPDATE document_id = document_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('eed000ef-7dc9-5678-9c00-013c6690d162', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '44c22569-dec2-50a3-a5ea-53751492dcee', 'Fasting Blood Sugar', 130, 'mg/dL', 70, 99, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('eeae52a2-5481-5bef-b93a-c8ca05d9ba60', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '44c22569-dec2-50a3-a5ea-53751492dcee', 'HbA1c', 7.0, '%', 4, 5.6, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO lab_results (lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status) VALUES ('ae30f6bc-8da7-5d9c-97de-4f87abacee6f', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '44c22569-dec2-50a3-a5ea-53751492dcee', 'Systolic BP', 130, 'mmHg', 90, 120, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'VERIFIED') ON DUPLICATE KEY UPDATE lab_result_id = lab_result_id;
INSERT INTO health_reports (report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at) VALUES ('de1aac4c-225d-51f6-ad12-29e50522d38d', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', '44c22569-dec2-50a3-a5ea-53751492dcee', '7a02badc-f5b1-5570-8648-95af78225850', 'Synthetic follow-up: Fasting Blood Sugar 130 mg/dL; HbA1c 7.0 %; Systolic BP 130 mmHg. Review with the treating clinician.', 'ENGLISH', 'DOCUMENT_SUMMARY', 'READY', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY)) ON DUPLICATE KEY UPDATE report_id = report_id;
INSERT INTO medicines (medicine_id, patient_id, medicine_name, dosage, instructions, start_date, total_quantity, remaining_quantity, quantity_unit, status) VALUES ('e8618e25-d5cf-5bb2-9521-ed8073684e09', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'Metformin', '500 mg', 'Synthetic recorded schedule; follow clinician instructions.', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 60, 12, 'units', 'ACTIVE') ON DUPLICATE KEY UPDATE medicine_id = medicine_id;
INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency, is_enabled) VALUES ('3364fae1-a57f-5e7b-a275-b69a76a6f679', 'e8618e25-d5cf-5bb2-9521-ed8073684e09', '08:00:00', 'DAILY', 1) ON DUPLICATE KEY UPDATE schedule_id = schedule_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('f0a24fd9-e7a7-56ad-ad98-547493984a44', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('306a0013-5bb5-5aa9-b563-c103f0c684fb', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('417e3ba6-f9aa-5eb9-a8ac-08d5d0be761d', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('1241a915-1024-59c0-af2d-3feeac1aa0f0', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('8aa517aa-beca-5b1d-833f-ab2ba1adc59f', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), '08:00:00'), 'MISSED', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('03a76576-cac5-5cc3-b3e4-29fa5dadda0a', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('08f7616c-7bdd-5d36-bf83-3bc9164ac4f6', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), '08:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action) VALUES ('6ce07eb3-8821-50e7-9911-9ffc3f3df70e', '3364fae1-a57f-5e7b-a275-b69a76a6f679', TIMESTAMP(CURRENT_DATE, '08:00:00'), 'PENDING') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO medicines (medicine_id, patient_id, medicine_name, dosage, instructions, start_date, total_quantity, remaining_quantity, quantity_unit, status) VALUES ('ab49e030-809c-5da4-8645-d7f725ce3500', 'a3bb2936-706a-5d27-b2c8-96c60bc3f977', 'Atorvastatin', '10 mg', 'Synthetic recorded schedule; follow clinician instructions.', DATE_SUB(CURRENT_DATE, INTERVAL 60 DAY), 60, 17, 'units', 'ACTIVE') ON DUPLICATE KEY UPDATE medicine_id = medicine_id;
INSERT INTO medication_schedules (schedule_id, medicine_id, reminder_time, frequency, is_enabled) VALUES ('a1ea8ad0-0204-5d71-84f8-263194622309', 'ab49e030-809c-5da4-8645-d7f725ce3500', '20:00:00', 'DAILY', 1) ON DUPLICATE KEY UPDATE schedule_id = schedule_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('61c545c9-cfbe-5127-9631-7fbca0de9d71', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('7a2f4981-9b36-5b23-beb3-9304f472a4f5', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('01d2b4d6-dc2b-5952-bb17-4a4c54823fcd', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), '20:00:00'), 'SKIPPED', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('d0723d8c-1eb0-58dd-9c95-eb5aedfc830f', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('b363d4a3-9570-50cc-b574-1181532b3423', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('92ce8b6f-fd2e-5f92-a256-4cd41a143476', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action, recorded_by) VALUES ('eb9ebb8e-6967-5af2-8e84-544f0213f408', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), '20:00:00'), 'TAKEN', '7a02badc-f5b1-5570-8648-95af78225850') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO dose_logs (dose_log_id, schedule_id, scheduled_at, action) VALUES ('1f18a6bc-3f7b-50b2-81c3-96aa28334f2e', 'a1ea8ad0-0204-5d71-84f8-263194622309', TIMESTAMP(CURRENT_DATE, '20:00:00'), 'PENDING') ON DUPLICATE KEY UPDATE dose_log_id = dose_log_id;
INSERT INTO notification_preferences (patient_id, sms_enabled, whatsapp_enabled, telegram_enabled) VALUES ('a3bb2936-706a-5d27-b2c8-96c60bc3f977', 0, 0, 0) ON DUPLICATE KEY UPDATE patient_id = patient_id;
COMMIT;
