package com.sgt.easycare.repository;

import com.sgt.easycare.dto.SupportPostRequestDTO;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class SupportCommunityRepository extends PendingSqlRepository {
    // Cheat: Community post list SQL will be added only if the final schema includes the stretch community feature.
    public List<Map<String, Object>> getPosts() { return sqlPending("support community posts"); }
    // Cheat: Community post insert SQL will be added only if the final schema includes the stretch community feature.
    public Map<String, Object> addPost(int caregiverId, SupportPostRequestDTO request) { return sqlPending("support community post"); }
}
