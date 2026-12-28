package com.sgt.easycare.exception;

public class IntegrationNotConfiguredException extends RuntimeException {
    public IntegrationNotConfiguredException(String integration) {
        super(integration + " integration is not configured yet.");
    }
}
