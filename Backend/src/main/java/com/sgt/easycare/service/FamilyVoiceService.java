package com.sgt.easycare.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;

@Service
public class FamilyVoiceService {
    private final PatientService patients;
    private final Path directory;

    public FamilyVoiceService(PatientService patients, @Value("${app.storage-dir:uploads}") String storage) {
        this.patients = patients;
        this.directory = Path.of(storage, "family-voice").toAbsolutePath().normalize();
    }

    // Cheat: Only a real patient UUID can be used to locate a recording on the backend.
    private Path file(String patientId) {
        String id = UUID.fromString(patientId).toString();
        patients.getPatient(id);
        return directory.resolve(id + ".txt");
    }

    // Cheat: The frontend receives the saved audio data URL for playback.
    public Map<String, String> get(String patientId) {
        Path path = file(patientId);
        try {
            return Map.of("clip", Files.exists(path) ? Files.readString(path) : "");
        } catch (IOException e) {
            throw new IllegalStateException("Could not read voice recording", e);
        }
    }

    // Cheat: Validates the short audio clip and saves it where other app devices can retrieve it.
    public Map<String, String> save(String patientId, String clip) {
        Path path = file(patientId);
        if (clip == null || !clip.matches("(?s)^data:audio/(webm|ogg|mp4|wav|mpeg)(;[^,]*)?;base64,.*$")) {
            throw new IllegalArgumentException("A supported audio recording is required");
        }
        try {
            byte[] audio = Base64.getDecoder().decode(clip.substring(clip.indexOf(',') + 1));
            if (audio.length == 0 || audio.length > 2_000_000) {
                throw new IllegalArgumentException("Recording must be under 2 MB");
            }
            Files.createDirectories(directory);
            Files.writeString(path, clip);
            return Map.of("clip", clip);
        } catch (IOException e) {
            throw new IllegalStateException("Could not save voice recording", e);
        }
    }
}
