package com.sgt.easycare.service;

import com.sgt.easycare.repository.*;
import org.springframework.stereotype.Service;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class PatientDashboardService {
    private final PatientService patients;
    private final PatientDashboardRepository dashboard;
    private final MedicineRepository medicines;
    private final ReminderRepository reminders;
    private final LabTrendRepository labs;
    private final DocumentRepository documents;
    private final EmergencyContactRepository contacts;

    public PatientDashboardService(PatientService patients, PatientDashboardRepository dashboard,
            MedicineRepository medicines, ReminderRepository reminders, LabTrendRepository labs,
            DocumentRepository documents, EmergencyContactRepository contacts) {
        this.patients = patients;
        this.dashboard = dashboard;
        this.medicines = medicines;
        this.reminders = reminders;
        this.labs = labs;
        this.documents = documents;
        this.contacts = contacts;
    }

    // Cheat: Each section reads the same patient ID from MySQL and returns one dashboard response.
    public Map<String, Object> load(String patientId) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("profile", patients.getPatient(patientId));
        result.put("medicines", medicines.getMedicines(patientId));
        result.put("reminders", reminders.getToday(patientId));
        result.put("labs", labs.getTrends(patientId, null, null, null));
        result.put("documents", documents.getDocuments(patientId));
        result.put("reports", dashboard.reports(patientId));
        result.put("contacts", contacts.getContacts(patientId));
        result.put("caregivers", dashboard.caregivers(patientId));
        return result;
    }
}
