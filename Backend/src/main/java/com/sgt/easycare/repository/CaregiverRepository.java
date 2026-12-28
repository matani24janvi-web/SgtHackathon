package com.sgt.easycare.repository;

import com.sgt.easycare.dto.CaregiverLoginRequestDTO;
import com.sgt.easycare.dto.CaregiverPatientCreateRequestDTO;
import com.sgt.easycare.dto.CaregiverRegisterRequestDTO;
import com.sgt.easycare.dto.ConsentUpdateRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class CaregiverRepository extends PendingSqlRepository {
    // Cheat: Caregiver insert SQL will be added after the account schema is confirmed.
    public Map<String, Object> register(CaregiverRegisterRequestDTO request) { return sqlPending("caregiver registration"); }
    // Cheat: Credential lookup SQL will be added after the account schema is confirmed.
    public Map<String, Object> login(CaregiverLoginRequestDTO request) { return sqlPending("caregiver login"); }
    // Cheat: Patient/profile insert and caregiver link SQL will be added after the consent schema is confirmed.
    public Map<String, Object> createPatient(int caregiverId, CaregiverPatientCreateRequestDTO request) { return sqlPending("caregiver patient setup"); }
    // Cheat: Consent-scoped patient list SQL will be added after the consent schema is confirmed.
    public List<Map<String, Object>> getPatients(int caregiverId) { return sqlPending("caregiver patient list"); }
    // Cheat: Consent grant/revoke SQL will be added after the consent schema is confirmed.
    public Map<String, Object> updateConsent(int caregiverId, int patientId, ConsentUpdateRequestDTO request) { return sqlPending("caregiver consent update"); }
}
