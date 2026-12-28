package com.sgt.easycare.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PasswordHasherTest {
    @Test void verifiesCorrectPasswordAndRejectsIncorrectPassword() {
        String hash = PasswordHasher.hash("EasyCareDemo123!");
        assertTrue(PasswordHasher.matches("EasyCareDemo123!", hash));
        assertFalse(PasswordHasher.matches("wrong", hash));
        assertFalse(hash.contains("EasyCareDemo123!"));
    }

    @Test void rejectsMalformedHashes() {
        assertFalse(PasswordHasher.matches("test", "invalid"));
        assertFalse(PasswordHasher.matches("test", null));
    }
}
