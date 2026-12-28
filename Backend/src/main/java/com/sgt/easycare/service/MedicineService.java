package com.sgt.easycare.service;

import com.sgt.easycare.dto.MedicineRequestDTO;
import com.sgt.easycare.repository.MedicineRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class MedicineService {
    @Autowired
    MedicineRepository medicineRepository;

    // Cheat: Returns the patient's confirmed medicine/schedule rows from MedicineRepository.
    public List<Map<String, Object>> getMedicines(int patientId) { return medicineRepository.getMedicines(patientId); }

    // Cheat: Allows medicine creation only after name, dose, and timing are confirmed by a person.
    public Map<String, Object> addMedicine(int patientId, MedicineRequestDTO request) {
        if (!Boolean.TRUE.equals(request.getUserConfirmed())) {
            throw new IllegalArgumentException("Confirm medicine name, dose, and timing before saving");
        }
        return medicineRepository.addMedicine(patientId, request);
    }

    // Cheat: Enforces confirmation before passing a medicine/schedule edit to MedicineRepository.
    public Map<String, Object> updateMedicine(int patientId, int medicineId, MedicineRequestDTO request) {
        if (!Boolean.TRUE.equals(request.getUserConfirmed())) {
            throw new IllegalArgumentException("Confirm medicine name, dose, and timing before saving");
        }
        return medicineRepository.updateMedicine(patientId, medicineId, request);
    }

    // Cheat: Returns dose history for the selected patient and medicine from MedicineRepository.
    public List<Map<String, Object>> getHistory(int patientId, int medicineId) { return medicineRepository.getHistory(patientId, medicineId); }
}
