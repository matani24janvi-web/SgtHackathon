package com.sgt.easycare.controller;

import com.sgt.easycare.service.SummaryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/summaries")
public class SummaryController {
    @Autowired
    SummaryService summaryService;

    // Cheat: The verified document produces English, Hindi and Marathi summaries.
    @PostMapping("/documents/{documentId}")
    public ResponseEntity<?> summarizeDocument(@PathVariable String patientId, @PathVariable String documentId) {
        return ResponseEntity.ok(summaryService.summarizeDocument(patientId, documentId));
    }

    // Cheat: Dashboard requests a plain-language summary in a chosen language; the service will summarize confirmed report data.
    @GetMapping("/{reportId}")
    public ResponseEntity<?> getSummary(@PathVariable String patientId,
                                                           @PathVariable String reportId,
                                                           @RequestParam(defaultValue = "en") String language) {
        return ResponseEntity.ok(summaryService.getSummary(patientId, reportId, language));
    }

    // Cheat: Consultation preparation asks for doctor questions; the service will build questions from confirmed report details.
    @PostMapping("/{reportId}/doctor-questions")
    public ResponseEntity<?> getDoctorQuestions(@PathVariable String patientId,
                                                                   @PathVariable String reportId) {
        return ResponseEntity.ok(summaryService.getDoctorQuestions(patientId, reportId));
    }
}
