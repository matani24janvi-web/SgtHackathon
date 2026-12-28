package com.sgt.easycare.service;

import com.sgt.easycare.repository.SummaryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class SummaryService {
    @Autowired
    SummaryRepository summaryRepository;

    // Cheat: Loads confirmed report values first; a selected language model will create a non-diagnostic summary later.
    public Map<String, Object> getSummary(int patientId, int reportId, String language) {
        Map<String, Object> confirmedData = summaryRepository.getConfirmedReportData(patientId, reportId);
        throw new com.sgt.easycare.exception.IntegrationNotConfiguredException("Multilingual summary generation");
    }

    // Cheat: Doctor question generation uses confirmed report data and a selected language model after integration.
    public Map<String, Object> getDoctorQuestions(int patientId, int reportId) {
        summaryRepository.getConfirmedReportData(patientId, reportId);
        throw new com.sgt.easycare.exception.IntegrationNotConfiguredException("Doctor question generation");
    }
}
