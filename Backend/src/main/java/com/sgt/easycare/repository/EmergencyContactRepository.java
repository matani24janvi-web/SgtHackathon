package com.sgt.easycare.repository;

import com.sgt.easycare.dto.EmergencyContactRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class EmergencyContactRepository extends PendingSqlRepository {
    // Cheat: Patient-scoped contact select SQL will be added after the emergency contact table is confirmed.
    public List<Map<String, Object>> getContacts(int patientId) { return sqlPending("emergency contact list"); }
    // Cheat: Contact insert SQL will be added after the emergency contact table is confirmed.
    public Map<String, Object> addContact(int patientId, EmergencyContactRequestDTO request) { return sqlPending("emergency contact creation"); }
    // Cheat: SOS event insert/notification SQL will be added after event fields are confirmed.
    public Map<String, Object> sendSos(int patientId) { return sqlPending("SOS request"); }
}
