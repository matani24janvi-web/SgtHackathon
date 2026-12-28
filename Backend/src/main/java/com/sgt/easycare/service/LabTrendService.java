package com.sgt.easycare.service;

import com.sgt.easycare.repository.LabTrendRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class LabTrendService {
    @Autowired
    LabTrendRepository labTrendRepository;

    // Cheat: Passes patient, metric, and date range filters to LabTrendRepository for confirmed result history.
    public List<Map<String, Object>> getTrends(String patientId, String metric, String from, String to) {
        return labTrendRepository.getTrends(patientId, metric, from, to);
    }
}
