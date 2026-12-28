package com.sgt.easycare.repository;

import com.sgt.easycare.exception.SchemaIntegrationPendingException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

abstract class PendingSqlRepository {

    @Autowired
    protected JdbcTemplate jdbcTemplate;

    // Cheat: Stops a database operation with a clear message until the schema owner supplies the final SQL/table names.
    protected <T> T sqlPending(String operation) {
        throw new SchemaIntegrationPendingException(operation);
    }
}
