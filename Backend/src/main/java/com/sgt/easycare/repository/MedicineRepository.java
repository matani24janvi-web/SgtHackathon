package com.sgt.easycare.repository;

import com.sgt.easycare.dto.MedicineRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class MedicineRepository extends PendingSqlRepository {
    // Cheat: Confirmed medicine select SQL will be added after the medicine tables are confirmed.
    public List<Map<String, Object>> getMedicines(int patientId) { return sqlPending("medicine list"); }
    // Cheat: Medicine/schedule insert SQL will be added after the medicine tables are confirmed.
    public Map<String, Object> addMedicine(int patientId, MedicineRequestDTO request) { return sqlPending("medicine creation"); }
    // Cheat: Medicine/schedule update SQL will be added after the medicine tables are confirmed.
    public Map<String, Object> updateMedicine(int patientId, int medicineId, MedicineRequestDTO request) { return sqlPending("medicine update"); }
    // Cheat: Dose history select SQL will be added after the dose-action table is confirmed.
    public List<Map<String, Object>> getHistory(int patientId, int medicineId) { return sqlPending("medicine history"); }
}
