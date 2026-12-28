package com.sgt.easycare.repository;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class DocumentRepository extends PendingSqlRepository {

    // Cheat: Stored file metadata is inserted into medical_documents with its patient and uploader IDs.
    public Map<String, Object> saveUpload(String patientId, String uploadedBy, String fileName,
                                           String fileUrl, String documentType) {
        String documentId = UUID.randomUUID().toString();
        jdbcTemplate.update("""
                INSERT INTO medical_documents
                    (document_id, patient_id, uploaded_by, document_type, file_name, file_url)
                VALUES (?, ?, ?, ?, ?, ?)
                """, documentId, patientId, uploadedBy, documentType, fileName, fileUrl);
        return findOne("""
                SELECT document_id AS documentId, patient_id AS patientId, uploaded_by AS uploadedBy,
                       document_type AS documentType, file_name AS fileName, file_url AS fileUrl,
                       processing_status AS processingStatus, uploaded_at AS uploadedAt
                FROM medical_documents WHERE document_id = ?
                """, documentId);
    }

    // Cheat: Patient document list reads metadata from medical_documents in newest-upload-first order.
    public List<Map<String, Object>> getDocuments(String patientId) {
        return jdbcTemplate.queryForList("""
                SELECT document_id AS documentId, document_type AS documentType, file_name AS fileName,
                       file_url AS fileUrl, document_date AS documentDate, uploaded_at AS uploadedAt,
                       processing_status AS processingStatus
                FROM medical_documents
                WHERE patient_id = ?
                ORDER BY uploaded_at DESC
                """, patientId);
    }
}
