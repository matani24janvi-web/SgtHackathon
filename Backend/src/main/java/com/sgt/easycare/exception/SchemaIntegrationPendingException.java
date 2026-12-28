package com.sgt.easycare.exception;

public class SchemaIntegrationPendingException extends RuntimeException {
    public SchemaIntegrationPendingException(String operation) {
        super("SQL for " + operation + " is waiting for the final database schema.");
    }
}
