package com.sgt.easycare.repository;

import com.sgt.easycare.dto.SupportPostRequestDTO;
import com.sgt.easycare.exception.ResourceNotFoundException;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class SupportCommunityRepository extends PendingSqlRepository {
    // Cheat: The community screen reads posts and their caregiver names from MySQL.
    public List<Map<String, Object>> getPosts() {
        return jdbcTemplate.queryForList("""
                SELECT p.post_id AS postId, p.caregiver_id AS caregiverId, u.full_name AS name,
                       p.message, p.created_at AS createdAt
                FROM community_posts p JOIN users u ON u.user_id = p.caregiver_id
                ORDER BY p.created_at DESC LIMIT 100
                """);
    }
    // Cheat: A registered caregiver's message is saved and returned to the community screen.
    public Map<String, Object> addPost(String caregiverId, SupportPostRequestDTO request) {
        if (findOne("SELECT user_id FROM users WHERE user_id = ? AND role = 'CAREGIVER'", caregiverId) == null)
            throw new ResourceNotFoundException("Caregiver not found");
        String id = UUID.randomUUID().toString();
        jdbcTemplate.update("INSERT INTO community_posts (post_id, caregiver_id, message) VALUES (?, ?, ?)",
                id, caregiverId, request.getMessage());
        return findOne("""
                SELECT p.post_id AS postId, p.caregiver_id AS caregiverId, u.full_name AS name,
                       p.message, p.created_at AS createdAt
                FROM community_posts p JOIN users u ON u.user_id = p.caregiver_id WHERE p.post_id = ?
                """, id);
    }
}
