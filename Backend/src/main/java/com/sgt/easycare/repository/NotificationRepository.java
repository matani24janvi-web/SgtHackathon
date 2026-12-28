package com.sgt.easycare.repository;

import com.sgt.easycare.dto.NotificationPreferenceRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public class NotificationRepository extends PendingSqlRepository {
    // Cheat: Notification preference select SQL will be added after the patient settings schema is confirmed.
    public Map<String, Object> getPreferences(int patientId) { return sqlPending("notification preferences"); }
    // Cheat: Notification preference update SQL will be added after the patient settings schema is confirmed.
    public Map<String, Object> updatePreferences(int patientId, NotificationPreferenceRequestDTO request) { return sqlPending("notification preference update"); }
    // Cheat: Missed-dose alert query SQL will be added after reminder/action tables are confirmed.
    public Map<String, Object> getMissedDoseAlerts(int patientId) { return sqlPending("missed-dose alerts"); }
}
