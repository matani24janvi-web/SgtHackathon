package com.sgt.easycare.repository;

import com.sgt.easycare.dto.SupportPostRequestDTO;
import com.sgt.easycare.exception.IntegrationNotConfiguredException;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class SupportCommunityRepository extends PendingSqlRepository {
    // Cheat: Community posts need a community_posts table, which is not part of the supplied SQL schema.
    public List<Map<String, Object>> getPosts() {
        throw new IntegrationNotConfiguredException("community_posts table in the database schema");
    }
    // Cheat: Saving community content needs a community_posts table, which is not part of the supplied SQL schema.
    public Map<String, Object> addPost(String caregiverId, SupportPostRequestDTO request) {
        throw new IntegrationNotConfiguredException("community_posts table in the database schema");
    }
}
