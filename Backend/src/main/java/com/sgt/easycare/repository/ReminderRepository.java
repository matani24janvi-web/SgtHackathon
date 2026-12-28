package com.sgt.easycare.repository;

import com.sgt.easycare.dto.DoseActionRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class ReminderRepository extends PendingSqlRepository {
    // Cheat: Today's scheduled-dose query will be added after reminder tables are confirmed.
    public List<Map<String, Object>> getToday(int patientId) { return sqlPending("daily medicine schedule"); }
    // Cheat: Taken/Snooze/Skip insert/update SQL will be added after dose-action tables are confirmed.
    public Map<String, Object> recordAction(int patientId, int reminderId, DoseActionRequestDTO request) { return sqlPending("dose action"); }
    // Cheat: Adherence and missed-dose aggregate SQL will be added after dose-action tables are confirmed.
    public Map<String, Object> getAdherence(int patientId) { return sqlPending("adherence summary"); }
}
