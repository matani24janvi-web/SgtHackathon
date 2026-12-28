package com.sgt.easycare.repository;

import com.sgt.easycare.exception.SchemaIntegrationPendingException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.EmptyResultDataAccessException;

import java.util.Map;

abstract class PendingSqlRepository {

    @Autowired
    protected JdbcTemplate jdbcTemplate;

    // Cheat: A single-row SQL lookup returns null instead of leaking Spring's empty-result exception to the API.
    protected Map<String, Object> findOne(String sql, Object... parameters) {
        try {
            return jdbcTemplate.queryForMap(sql, parameters);
        } catch (EmptyResultDataAccessException exception) {
            return null;
        }
    }

    // Cheat: Stops a database operation with a clear message until the schema owner supplies the final SQL/table names.
    protected <T> T sqlPending(String operation) {
        throw new SchemaIntegrationPendingException(operation);
    }
}
