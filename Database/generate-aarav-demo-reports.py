"""Generate two synthetic, non-clinical PDF fixtures for the EasyCare demo."""
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "UI" / "public" / "demo-reports"


def make_pdf(lines):
    def escape(text):
        return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

    commands = ["BT /F1 14 Tf 50 780 Td"]
    for index, line in enumerate(lines):
        if index:
            commands.append("0 -25 Td")
        commands.append(f"({escape(line)}) Tj")
    commands.append("ET")
    stream = "\n".join(commands).encode("ascii")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"\nendstream",
    ]
    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for index, obj in enumerate(objects, 1):
        offsets.append(len(pdf))
        pdf.extend(f"{index} 0 obj\n".encode() + obj + b"\nendobj\n")
    start = len(pdf)
    pdf.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode())
    for offset in offsets[1:]:
        pdf.extend(f"{offset:010d} 00000 n \n".encode())
    pdf.extend(f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{start}\n%%EOF\n".encode())
    return pdf


OUTPUT.mkdir(parents=True, exist_ok=True)
for visit, crp, esr in [(1, "4.8", "22"), (2, "3.9", "18")]:
    lines = [
        "SYNTHETIC DEMO - Knee follow-up blood tests",
        "Patient: Aarav Demo Patient",
        f"Follow-up visit: {visit}",
        f"C-reactive protein: {crp} mg/L (sample range 0-5)",
        f"ESR: {esr} mm/h (sample range 0-20)",
        "For demonstration only. Discuss results with the treating clinician.",
        "These tests alone do not diagnose the cause of knee pain.",
    ]
    (OUTPUT / f"aarav_knee_followup_{visit}.pdf").write_bytes(make_pdf(lines))
