package com.sgt.easycare.service;

import com.sgt.easycare.repository.*;
import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PatientDashboardServiceTest {
    @Test void assemblesAllSectionsForTheRequestedPatient() {
        PatientService patients = mock(PatientService.class);
        PatientDashboardRepository dashboard = mock(PatientDashboardRepository.class);
        MedicineRepository medicines = mock(MedicineRepository.class);
        ReminderRepository reminders = mock(ReminderRepository.class);
        LabTrendRepository labs = mock(LabTrendRepository.class);
        DocumentRepository documents = mock(DocumentRepository.class);
        EmergencyContactRepository contacts = mock(EmergencyContactRepository.class);
        when(patients.getPatient("patient-1")).thenReturn(Map.of("patientId", "patient-1"));
        when(labs.getTrends("patient-1", null, null, null)).thenReturn(List.of(Map.of("value", 119)));
        var result = new PatientDashboardService(patients, dashboard, medicines, reminders, labs, documents, contacts).load("patient-1");
        assertEquals(8, result.size());
        assertEquals("patient-1", ((Map<?, ?>) result.get("profile")).get("patientId"));
        assertEquals(1, ((List<?>) result.get("labs")).size());
        verify(dashboard).reports("patient-1");
        verify(dashboard).caregivers("patient-1");
        verify(reminders).getToday("patient-1");
    }
}
