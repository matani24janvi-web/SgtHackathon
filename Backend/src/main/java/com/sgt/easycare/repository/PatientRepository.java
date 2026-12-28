package com.sgt.easycare.repository;

import com.sgt.easycare.dto.PatientCreateRequestDTO;
import com.sgt.easycare.dto.PatientUpdateRequestDTO;
import com.sgt.easycare.dto.PatientLoginRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public class PatientRepository extends PendingSqlRepository {
    // Cheat: Patient ID/PIN lookup SQL will be added after the authentication schema is confirmed.
    public Map<String, Object> login(PatientLoginRequestDTO request) { return sqlPending("patient login"); }
    // Cheat: Patient create SQL will be added here after the final patient/profile table names are confirmed.
    public Map<String, Object> createHospitalPatient(PatientCreateRequestDTO request) { return sqlPending("patient creation"); }
    // Cheat: Patient select SQL will be added here after the final patient/profile table names are confirmed.
    public Map<String, Object> findById(int patientId) { return sqlPending("patient lookup"); }
    // Cheat: Patient update SQL will be added here after the final patient/profile table names are confirmed.
    public Map<String, Object> update(int patientId, PatientUpdateRequestDTO request) { return sqlPending("patient update"); }
}
