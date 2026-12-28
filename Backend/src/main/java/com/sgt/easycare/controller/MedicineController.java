package com.sgt.easycare.controller;

import com.sgt.easycare.dto.MedicineRequestDTO;
import com.sgt.easycare.service.MedicineService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/medicines")
public class MedicineController {
    @Autowired
    MedicineService medicineService;

    // Cheat: Medicine list request comes here; the service will return confirmed medicines for the patient.
    @GetMapping
    public ResponseEntity<?> getMedicines(@PathVariable String patientId) {
        return ResponseEntity.ok(medicineService.getMedicines(patientId));
    }

    // Cheat: Confirmed medicine details come here; the service will validate them and create the medicine schedule.
    @PostMapping
    public ResponseEntity<?> addMedicine(@PathVariable String patientId,
                                                            @Valid @RequestBody MedicineRequestDTO request) {
        return ResponseEntity.ok(medicineService.addMedicine(patientId, request));
    }

    // Cheat: Medicine edits come here; the service will update the confirmed medicine and its schedule.
    @PutMapping("/{medicineId}")
    public ResponseEntity<?> updateMedicine(@PathVariable String patientId,
                                                               @PathVariable String medicineId,
                                                               @Valid @RequestBody MedicineRequestDTO request) {
        return ResponseEntity.ok(medicineService.updateMedicine(patientId, medicineId, request));
    }

    // Cheat: Medicine history request comes here; the service will return recorded dose actions.
    @GetMapping("/{medicineId}/history")
    public ResponseEntity<?> getMedicineHistory(@PathVariable String patientId,
                                                                   @PathVariable String medicineId) {
        return ResponseEntity.ok(medicineService.getHistory(patientId, medicineId));
    }
}
