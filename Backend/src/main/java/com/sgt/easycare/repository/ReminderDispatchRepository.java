package com.sgt.easycare.repository;

import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;

@Repository
public class ReminderDispatchRepository extends PendingSqlRepository {
    // A unique key prevents duplicate sends across scheduler ticks and backend instances.
    public boolean claim(String patientId, LocalDate date, LocalTime time, String channel) {
        return jdbcTemplate.update("""
                INSERT IGNORE INTO reminder_dispatches
                    (patient_id, reminder_date, reminder_time, channel, status)
                VALUES (?, ?, ?, ?, 'PENDING')
                """, patientId, date.toString(), time.toString(), channel) == 1;
    }

    public void finish(String patientId, LocalDate date, LocalTime time, String channel, String status, String sid) {
        jdbcTemplate.update("""
                UPDATE reminder_dispatches SET status = ?, provider_sid = ?
                WHERE patient_id = ? AND reminder_date = ? AND reminder_time = ? AND channel = ?
                """, status, sid, patientId, date.toString(), time.toString(), channel);
    }

    public String familyPhone(String patientId) {
        var rows = jdbcTemplate.queryForList("""
                SELECT phone_number FROM emergency_contacts
                WHERE patient_id = ? ORDER BY priority_order, contact_id
                """, String.class, patientId);
        return rows.isEmpty() ? "" : rows.get(0);
    }

    public String patientPhone(String patientId) {
        var row = findOne("""
                SELECT u.phone_number FROM patients p JOIN users u ON u.user_id = p.user_id
                WHERE p.patient_id = ?
                """, patientId);
        return row == null || row.get("phone_number") == null ? "" : String.valueOf(row.get("phone_number"));
    }
}
