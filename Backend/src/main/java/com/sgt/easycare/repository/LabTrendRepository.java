package com.sgt.easycare.repository;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class LabTrendRepository extends PendingSqlRepository {
    // Cheat: Confirmed lab values query will be added after lab result columns and indexes are confirmed.
    public List<Map<String, Object>> getTrends(int patientId, String metric, String from, String to) { return sqlPending("lab trends"); }
}
