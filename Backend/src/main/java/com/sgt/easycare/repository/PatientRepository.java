package com.sgt.easycare.repository;

import com.sgt.easycare.dto.PatientCreateRequestDTO;
import com.sgt.easycare.dto.PatientUpdateRequestDTO;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Repository
public class PatientRepository extends PendingSqlRepository {

    // Cheat: Email lookup returns the account hash and patient profile so PatientService can verify login safely.
    public Map<String, Object> loginAccount(String email) {
        return findOne("""
                SELECT u.user_id, u.full_name, u.email, u.password_hash, u.role,
                       p.patient_id, p.preferred_language
                FROM users u
                JOIN patients p ON p.user_id = u.user_id
                WHERE LOWER(u.email) = LOWER(?) AND u.role = 'PATIENT' AND u.is_active = TRUE
                """, email);
    }

    // Cheat: New hospital patient and login account are inserted together into users and patients.
    @Transactional
    public Map<String, Object> createHospitalPatient(PatientCreateRequestDTO request, String passwordHash) {
        String userId = UUID.randomUUID().toString();
        String patientId = UUID.randomUUID().toString();

        jdbcTemplate.update("""
                INSERT INTO users (user_id, full_name, email, password_hash, role)
                VALUES (?, ?, ?, ?, 'PATIENT')
                """, userId, request.getName(), request.getEmail(), passwordHash);

        jdbcTemplate.update("""
                INSERT INTO patients (patient_id, user_id, full_name, date_of_birth, gender,
                    blood_group, medical_history, known_allergies, preferred_language,
                    onboarding_source, hospital_id, doctor_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'HOSPITAL', ?, ?)
                """, patientId, userId, request.getName(), request.getDateOfBirth(),
                request.getGender(), request.getBloodGroup(), request.getMedicalHistory(),
                request.getAllergies(), request.getPreferredLanguage() == null ? "ENGLISH" : request.getPreferredLanguage().toUpperCase(), request.getHospitalId(),
                request.getDoctorId());

        return findById(patientId);
    }

    // Cheat: Patient profile lookup joins the assigned hospital and doctor names for the dashboard.
    public Map<String, Object> findById(String patientId) {
        return findOne("""
                SELECT p.patient_id AS patientId, p.user_id AS userId, p.full_name AS name,
                       p.date_of_birth AS dateOfBirth, p.gender, p.blood_group AS bloodGroup,
                       p.medical_history AS medicalHistory, p.known_allergies AS allergies,
                       p.preferred_language AS preferredLanguage, p.onboarding_source AS onboardingSource,
                       p.hospital_id AS hospitalId, h.hospital_name AS hospitalName,
                       p.doctor_id AS doctorId, d.doctor_name AS doctorName,
                       d.specialization AS doctorSpecialty, d.phone_number AS doctorPhone
                FROM patients p
                LEFT JOIN hospitals h ON h.hospital_id = p.hospital_id
                LEFT JOIN doctors d ON d.doctor_id = p.doctor_id
                WHERE p.patient_id = ?
                """, patientId);
    }

    // Cheat: Edited profile fields update the matching row in patients, then return the refreshed profile.
    public Map<String, Object> update(String patientId, PatientUpdateRequestDTO request) {
        jdbcTemplate.update("""
                UPDATE patients
                SET full_name = COALESCE(?, full_name),
                    date_of_birth = COALESCE(?, date_of_birth),
                    gender = COALESCE(?, gender),
                    blood_group = COALESCE(?, blood_group),
                    medical_history = COALESCE(?, medical_history),
                    known_allergies = COALESCE(?, known_allergies),
                    preferred_language = COALESCE(?, preferred_language),
                    hospital_id = COALESCE(?, hospital_id),
                    doctor_id = COALESCE(?, doctor_id)
                WHERE patient_id = ?
                """, request.getName(), request.getDateOfBirth(), request.getGender(),
                request.getBloodGroup(), request.getMedicalHistory(), request.getAllergies(),
                request.getPreferredLanguage(), request.getHospitalId(), request.getDoctorId(), patientId);
        return findById(patientId);
    }
}
