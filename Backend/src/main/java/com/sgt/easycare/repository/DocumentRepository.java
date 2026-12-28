package com.sgt.easycare.repository;

import org.springframework.stereotype.Repository;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Repository
public class DocumentRepository extends PendingSqlRepository {
    // Cheat: Document metadata insert SQL will be added after the document storage fields are confirmed.
    public Map<String, Object> saveUpload(int patientId, MultipartFile file, String documentType) { return sqlPending("document upload"); }
    // Cheat: Patient-scoped document select SQL will be added after the document table is confirmed.
    public List<Map<String, Object>> getDocuments(int patientId) { return sqlPending("document list"); }
}
