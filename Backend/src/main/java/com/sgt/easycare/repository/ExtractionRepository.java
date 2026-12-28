package com.sgt.easycare.repository;

import com.sgt.easycare.dto.ExtractionConfirmRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public class ExtractionRepository extends PendingSqlRepository {
    // Cheat: Extraction candidate select SQL will be added after the extraction schema is confirmed.
    public Map<String, Object> getReview(int documentId) { return sqlPending("extraction review"); }
    // Cheat: Confirmed-field save SQL will be added after the extraction schema is confirmed.
    public Map<String, Object> confirm(int documentId, ExtractionConfirmRequestDTO request) { return sqlPending("extraction confirmation"); }
}
