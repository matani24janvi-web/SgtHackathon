"""Generate repeatable synthetic EasyCare SQL and matching PDF report fixtures."""
from pathlib import Path
import base64
import hashlib
import uuid

ROOT = Path(__file__).resolve().parents[1]
NAMESPACE = uuid.UUID("b2090e27-20e4-4d98-9c3e-4df84e6dbbc1")


def uid(key):
    return str(uuid.uuid5(NAMESPACE, key))


def password_hash(key):
    salt = hashlib.sha256(("synthetic-demo-" + key).encode()).digest()[:16]
    derived = hashlib.pbkdf2_hmac("sha256", b"EasyCareDemo123!", salt, 210000)
    return "pbkdf2$210000$" + base64.b64encode(salt).decode() + "$" + base64.b64encode(derived).decode()


def pdf(lines):
    def esc(s):
        return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    commands = ["BT /F1 14 Tf 45 780 Td"]
    for i, line in enumerate(lines):
        if i:
            commands.append("0 -24 Td")
        commands.append(f"({esc(line)}) Tj")
    stream = "\n".join(commands + ["ET"]).encode("ascii")
    objects = [b"<< /Type /Catalog /Pages 2 0 R >>",
               b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
               b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
               b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
               f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"\nendstream"]
    data = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for i, obj in enumerate(objects, 1):
        offsets.append(len(data))
        data.extend(f"{i} 0 obj\n".encode() + obj + b"\nendobj\n")
    start = len(data)
    data.extend(b"xref\n0 6\n0000000000 65535 f \n")
    for offset in offsets[1:]:
        data.extend(f"{offset:010d} 00000 n \n".encode())
    data.extend(f"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n{start}\n%%EOF\n".encode())
    return data


class Expr(str):
    pass


def date(days):
    return Expr(f"DATE_SUB(CURRENT_DATE, INTERVAL {days} DAY)")


def literal(value):
    if isinstance(value, Expr):
        return value
    if value is None:
        return "NULL"
    if isinstance(value, (int, float)):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


sql = ["-- Synthetic demo data. Existing records are preserved. Run after the base schema.",
       "USE medical_report_companion;", "START TRANSACTION;"]


def insert(table, columns, values):
    first = columns.split(",")[0].strip()
    sql.append(f"INSERT INTO {table} ({columns}) VALUES (" + ", ".join(map(literal, values))
               + f") ON DUPLICATE KEY UPDATE {first} = {first};")


caregiver = uid("user-yami")
hospital = uid("hospital")
doctor = uid("doctor")
insert("users", "user_id, full_name, email, password_hash, role",
       [caregiver, "Yami Khan", "yami.khan@example.test", password_hash("yami"), "CAREGIVER"])
insert("hospitals", "hospital_id, hospital_name, city", [hospital, "EasyCare Demo Hospital", "Pune"])
insert("doctors", "doctor_id, hospital_id, doctor_name, specialization",
       [doctor, hospital, "Dr. Neha Demo", "General Medicine"])

profiles = [
    ("suhani", "Suhani Shah", "1980-06-12", "FEMALE", "B+",
     "Synthetic history: type 2 diabetes follow-up and blood pressure monitoring.",
     [(146, 7.2, 138), (132, 6.9, 132), (119, 6.5, 126)],
     [("Metformin", "500 mg"), ("Amlodipine", "5 mg")]),
    ("meera", "Meera Shah", "1957-09-21", "FEMALE", "O+",
     "Synthetic history: hypertension follow-up and intermittent knee stiffness.",
     [(105, 5.8, 148), (101, 5.7, 140), (98, 5.6, 134)],
     [("Amlodipine", "5 mg"), ("Vitamin D", "1000 IU")]),
    ("rajesh", "Rajesh Shah", "1954-03-08", "MALE", "A+",
     "Synthetic history: type 2 diabetes and lipid monitoring.",
     [(158, 7.8, 142), (143, 7.4, 136), (130, 7.0, 130)],
     [("Metformin", "500 mg"), ("Atorvastatin", "10 mg")]),
]
out = ROOT / "UI" / "public" / "demo-reports"
out.mkdir(parents=True, exist_ok=True)
for key, name, dob, gender, blood, history, readings, medicines in profiles:
    user, patient = uid("user-" + key), uid("patient-" + key)
    insert("users", "user_id, full_name, email, password_hash, role",
           [user, name, key + ".shah@example.test", password_hash(key), "PATIENT"])
    insert("patients", "patient_id, user_id, full_name, date_of_birth, gender, blood_group, medical_history, known_allergies, preferred_language, onboarding_source, hospital_id, doctor_id",
           [patient, user, name, dob, gender, blood, history, "No allergies recorded in this synthetic profile.", "ENGLISH", "CAREGIVER", hospital, doctor])
    insert("caregiver_patients", "caregiver_patient_id, caregiver_id, patient_id, relationship, permission_level",
           [uid("link-" + key), caregiver, patient, "Family caregiver", "MANAGE"])
    insert("emergency_contacts", "contact_id, patient_id, contact_name, relationship, phone_number, priority_order",
           [uid("contact-" + key), patient, "Yami Khan", "Family caregiver", "+910000000001", 1])
    for visit, (days, values) in enumerate(zip([60, 30, 1], readings), 1):
        doc = uid(f"doc-{key}-{visit}")
        filename = f"{key}_followup_{visit}.pdf"
        insert("medical_documents", "document_id, patient_id, uploaded_by, document_type, file_name, file_url, document_date, processing_status",
               [doc, patient, caregiver, "LAB_REPORT", filename, "/demo-reports/" + filename, date(days), "PROCESSED"])
        labels = [("Fasting Blood Sugar", values[0], "mg/dL", 70, 99),
                  ("HbA1c", values[1], "%", 4, 5.6),
                  ("Systolic BP", values[2], "mmHg", 90, 120)]
        for test, value, unit, low, high in labels:
            insert("lab_results", "lab_result_id, patient_id, document_id, test_name, test_value, unit, reference_min, reference_max, test_date, verification_status",
                   [uid(f"lab-{key}-{visit}-{test}"), patient, doc, test, value, unit, low, high, date(days), "VERIFIED"])
        summary = "Synthetic follow-up: " + "; ".join(f"{t} {v} {u}" for t, v, u, _, _ in labels) + ". Review with the treating clinician."
        insert("health_reports", "report_id, patient_id, document_id, generated_by, summary, language, report_type, status, generated_at",
               [uid(f"report-{key}-{visit}"), patient, doc, caregiver, summary, "ENGLISH", "DOCUMENT_SUMMARY", "READY", date(days)])
        (out / filename).write_bytes(pdf(["SYNTHETIC DEMO - EasyCare follow-up", "Patient: " + name,
            f"Visit {visit} - {days} days before seed date", *[f"{t}: {v} {u}" for t, v, u, _, _ in labels],
            "Illustrative data only. Review with a clinician."]))
    for index, (medicine, dose) in enumerate(medicines):
        med, schedule = uid(f"med-{key}-{index}"), uid(f"schedule-{key}-{index}")
        time = ["08:00:00", "20:00:00"][index]
        insert("medicines", "medicine_id, patient_id, medicine_name, dosage, instructions, start_date, total_quantity, remaining_quantity, quantity_unit, status",
               [med, patient, medicine, dose, "Synthetic recorded schedule; follow clinician instructions.", date(60), 60, 12 + index * 5, "units", "ACTIVE"])
        insert("medication_schedules", "schedule_id, medicine_id, reminder_time, frequency, is_enabled",
               [schedule, med, time, "DAILY", 1])
        for offset in range(7, 0, -1):
            action = "MISSED" if offset == 3 and index == 0 else "SKIPPED" if offset == 5 and index == 1 else "TAKEN"
            scheduled = Expr(f"TIMESTAMP(DATE_SUB(CURRENT_DATE, INTERVAL {offset} DAY), '{time}')")
            insert("dose_logs", "dose_log_id, schedule_id, scheduled_at, action, recorded_by",
                   [uid(f"dose-{key}-{index}-{offset}"), schedule, scheduled, action, caregiver])
        insert("dose_logs", "dose_log_id, schedule_id, scheduled_at, action",
               [uid(f"dose-{key}-{index}-today"), schedule, Expr(f"TIMESTAMP(CURRENT_DATE, '{time}')"), "PENDING"])
    insert("notification_preferences", "patient_id, sms_enabled, whatsapp_enabled, telegram_enabled", [patient, 0, 0, 0])
sql.append("COMMIT;")
(ROOT / "Database" / "suhani-yami-family-demo.sql").write_text("\n".join(sql) + "\n", encoding="utf-8")
print("Generated synthetic SQL and 9 PDF reports.")
