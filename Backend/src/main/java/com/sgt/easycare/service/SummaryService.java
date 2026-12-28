package com.sgt.easycare.service;

import com.sgt.easycare.repository.SummaryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class SummaryService {
    @Autowired
    SummaryRepository summaryRepository;
    @Autowired
    GeminiSummaryService gemini;

    // Cheat: After confirmation, save one informational summary in each supported language.
    public List<Map<String, Object>> summarizeDocument(String patientId, String documentId) {
        List<Map<String, Object>> labs = summaryRepository.getDocumentLabs(patientId, documentId);
        if (labs.isEmpty()) throw new IllegalArgumentException("No verified lab results for this document");
        List<String> values = new ArrayList<>();
        for (Map<String, Object> lab : labs) {
            Object value = lab.get("value") == null ? lab.get("textualValue") : lab.get("value");
            if (value != null) values.add(lab.get("testName") + ": " + value
                    + (lab.get("unit") == null ? "" : " " + lab.get("unit")));
        }
        List<Map<String, Object>> summaries = new ArrayList<>();
        for (String language : List.of("ENGLISH", "HINDI", "MARATHI")) {
            String text = gemini.summarize(labs, language,
                    localizedSummary(language, labs.size(), String.join(", ", values)));
            summaries.add(summaryRepository.saveSummary(patientId, documentId, language, text));
        }
        return summaries;
    }

    // Cheat: Reads only confirmed lab rows, builds a non-diagnostic explanation, then saves it to health_reports.
    public Map<String, Object> getSummary(String patientId, String reportId, String language) {
        Map<String, Object> data = summaryRepository.getConfirmedReportData(patientId, reportId);
        String normalizedLanguage = normalizeLanguage(language);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> labs = (List<Map<String, Object>>) data.get("confirmedLabs");
        List<String> values = new ArrayList<>();
        for (Map<String, Object> lab : labs) {
            Object value = lab.get("value") == null ? lab.get("textualValue") : lab.get("value");
            if (value != null) {
                String unit = lab.get("unit") == null ? "" : " " + lab.get("unit");
                values.add(lab.get("testName") + ": " + value + unit);
            }
        }
        String listedValues = values.isEmpty() ? localizedNoValues(normalizedLanguage) : String.join("; ", values);
        String summary = gemini.summarize(labs, normalizedLanguage,
                localizedSummary(normalizedLanguage, labs.size(), listedValues));
        Object documentId = data.get("documentId");
        return summaryRepository.saveSummary(patientId, documentId == null ? null : documentId.toString(),
                normalizedLanguage, summary);
    }

    // Cheat: Consultation prep reads the confirmed report and returns general questions without interpreting results.
    public Map<String, Object> getDoctorQuestions(String patientId, String reportId) {
        Map<String, Object> report = summaryRepository.getConfirmedReportData(patientId, reportId);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> labs = (List<Map<String, Object>>) report.get("confirmedLabs");
        return Map.of("reportId", reportId, "questions", List.of(
                "What do these recorded results mean in the context of my health?",
                "Should any test be repeated, and when?",
                "Are there symptoms I should watch for?",
                "Could any of my current medicines affect these results?"),
                "confirmedResultCount", labs.size(), "medicalAdvice", false);
    }

    // Cheat: Normalizes UI language aliases to the exact enum values allowed by the health_reports table.
    private String normalizeLanguage(String language) {
        if (language == null) return "ENGLISH";
        return switch (language.trim().toUpperCase()) {
            case "HI", "HINDI" -> "HINDI";
            case "MR", "MARATHI" -> "MARATHI";
            case "EN", "ENGLISH", "" -> "ENGLISH";
            default -> throw new IllegalArgumentException("Language must be English, Hindi, or Marathi");
        };
    }

    // Cheat: Returns a short translated safety note and the confirmed result values without giving a diagnosis.
    private String localizedSummary(String language, int count, String values) {
        return switch (language) {
            case "HINDI" -> "इस रिपोर्ट में " + count + " पुष्टि किए गए जांच परिणाम हैं। दर्ज मान: " + values
                    + "। यह केवल जानकारी का सार है, निदान या इलाज की सलाह नहीं। कृपया डॉक्टर से चर्चा करें।";
            case "MARATHI" -> "या अहवालात " + count + " पुष्टी केलेले तपासणी निकाल आहेत. नोंदवलेली मूल्ये: " + values
                    + ". हा फक्त माहितीचा सारांश आहे; निदान किंवा उपचारांचा सल्ला नाही. कृपया डॉक्टरांशी चर्चा करा.";
            default -> "This report contains " + count + " confirmed test result(s). Recorded values: " + values
                    + ". This is an information summary, not a diagnosis or treatment advice. Please discuss it with a doctor.";
        };
    }

    // Cheat: Provides a translated safe fallback when the report has no confirmed numeric or text lab values.
    private String localizedNoValues(String language) {
        return switch (language) {
            case "HINDI" -> "कोई पुष्टि किया गया मान उपलब्ध नहीं है";
            case "MARATHI" -> "कोणतेही पुष्टी केलेले मूल्य उपलब्ध नाही";
            default -> "no confirmed values are available";
        };
    }
}
