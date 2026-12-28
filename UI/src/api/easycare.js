const base = import.meta.env.VITE_API_BASE_URL || '/api';

export async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(base + path, { ...options, headers });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || body?.detail || `Request failed (${response.status})`);
  return body;
}
export const post = (path, body = {}) => request(path, { method: 'POST', body: JSON.stringify(body) });
export const put = (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) });
const patientPath = (id) => `/patients/${encodeURIComponent(id)}`;

function displayTime(value) {
  const match = String(value || '').match(/(?:T|^)(\d{2}):(\d{2})/);
  if (!match) return '';
  const hour = Number(match[1]);
  return `${String(hour % 12 || 12).padStart(2, '0')}:${match[2]} ${hour < 12 ? 'AM' : 'PM'}`;
}
function slotFor(time) {
  const hour = Number(String(time || '').match(/^(\d{2})/)?.[1] || 0);
  return hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Night';
}
// Cheat: Maps the saved dashboard rows into the fields used by the current UI.
export async function loadPatient(id) {
  const [data, voice] = await Promise.all([
    request(patientPath(id) + '/dashboard'), request(patientPath(id) + '/family-voice')
  ]);
  const p = data.profile;
  const rows = data.reminders.length ? data.reminders : data.medicines;
  const medicines = rows.map((r) => {
    const time = r.reminderTime || r.scheduledAt || '';
    return { id: r.reminderId || r.medicineId, medicineId: r.medicineId, reminderId: r.reminderId, scheduleId: r.scheduleId,
      name: r.medicineName || r.name, dosage: r.dose, instruction: r.instruction || '',
      time: displayTime(time), slot: slotFor(time),
      status: ({ TAKEN: 'taken', SKIPPED: 'skipped', SNOOZED: 'snoozed', MISSED: 'missed' })[r.action] || 'pending',
      snoozedUntil: r.snoozedUntil, stockCount: Number(r.remainingQuantity ?? 0), dosesPerDay: 1 };
  });
  const labDays = new Map();
  for (const l of data.labs) {
    const name = String(l.testName || '').toLowerCase();
    const value = l.value == null ? null : Number(l.value);
    const date = String(l.testDate || '').slice(0, 10);
    if (!labDays.has(date)) labDays.set(date, { date, label: date, verified: true, metrics: {} });
    const day = labDays.get(date);
    if (value == null || !Number.isFinite(value)) continue;
    const key = name.includes('fasting') && (name.includes('sugar') || name.includes('glucose')) ? 'fastingSugar'
      : name.includes('hba1c') ? 'hba1c' : name.includes('systolic') ? 'bpSys' : 'lab:' + l.testName;
    day[key] = value;
    day.metrics[key] = { key, label: l.testName, unit: l.unit || '' };
  }
  const labHistory = [...labDays.values()].sort((a, b) => a.date.localeCompare(b.date));
  const grouped = new Map();
  for (const r of data.reports) {
    if (r.status !== 'READY') continue;
    const key = r.documentId || r.reportId;
    if (!grouped.has(key)) {
      const document = data.documents.find(d => d.documentId === r.documentId);
      const readings = data.labs.filter(l => r.documentId && l.documentId === r.documentId).map(l => ({
        id: l.labResultId, label: l.testName, value: l.value, textualValue: l.textualValue,
        unit: l.unit || '', referenceMin: l.referenceMin, referenceMax: l.referenceMax
      }));
      const first = readings[0];
      grouped.set(key, {
      id: r.reportId, title: r.reportType === 'CONSOLIDATED_HEALTH_REPORT' ? 'Health Report' : readings.length ? 'Verified Lab Report Summary' : 'Medical Report Summary',
      docName: document?.fileName || 'Verified report',
      date: String(document?.documentDate || r.generatedAt || '').slice(0, 10), verified: true, urgent: false,
      plainText: {}, readings,
      doctorQuestions: first ? [
        `What does my ${first.label} result mean for my care?`,
        'Should we repeat any of these tests, and when?'
      ] : []
      });
    }
    const language = ({ ENGLISH: 'en', HINDI: 'hi', MARATHI: 'mr' })[r.language] || 'en';
    if (!grouped.get(key).plainText[language]) grouped.get(key).plainText[language] = r.summary;
  }
  const summaries = [...grouped.values()];
  const age = p.dateOfBirth ? Math.floor((Date.now() - new Date(p.dateOfBirth).getTime()) / 31557600000) : null;
  return { id: p.patientId, userId: p.userId, name: p.name, dob: p.dateOfBirth, age,
    gender: p.gender, bloodGroup: p.bloodGroup, medicalHistory: p.medicalHistory,
    allergies: p.allergies, onboardingSource: p.onboardingSource,
    hospital: p.hospitalName ? { name: p.hospitalName } : null,
    doctor: { name: p.doctorName || '', specialty: p.doctorSpecialty || 'Doctor', phone: p.doctorPhone || '' },
    medicines, labHistory, summaries, familyVoiceClip: voice.clip || '',
    documents: data.documents.map((d) => ({ id: d.documentId, name: d.fileName, type: d.documentType, date: d.uploadedAt, status: d.processingStatus, url: d.fileUrl })),
    emergencyContacts: data.contacts.map((c) => ({ id: c.contactId, name: c.name, relation: c.relationship, phone: c.phone })),
    caregivers: data.caregivers.map((c) => ({ name: c.name, role: c.relationship || 'Caregiver', consent: c.permissionLevel })) };
}
export const api = {
  patient: patientPath,
  loginPatient: (email, password) => post('/patients/login', { email, password }),
  caregiverAuth: (mode, data) => post('/caregivers/' + (mode === 'register' ? 'register' : 'login'), data),
  caregiverPatients: (id) => request(`/caregivers/${id}/patients`),
  createPatient: (id, body) => post(`/caregivers/${id}/patients`, body),
  setupPatient: (body) => post('/patients/hospital-setup', body),
  addMedicine: (id, body) => post(patientPath(id) + '/medicines', { ...body, dose: body.dosage, userConfirmed: true, totalQuantity: body.stockCount, quantityUnit: 'pills' }),
  action: (id, reminderId, action) => post(patientPath(id) + `/reminders/${reminderId}/actions`, { action }),
  saveVoice: (id, clip) => put(patientPath(id) + '/family-voice', { clip }),
  putConsent: (caregiverId, patientId) => put(`/caregivers/${caregiverId}/patients/${patientId}/consent`, { consentGranted: true, accessLevel: 'VIEW' }),
  summarize: (id, docId) => post(patientPath(id) + `/summaries/documents/${docId}`),
  generateReport: (id) => post(patientPath(id) + '/health-reports'),
  shareReport: (id, reportId) => post(patientPath(id) + `/health-reports/${reportId}/share`, { expiresInMinutes: 60, accessType: 'HEALTH_REPORT' }),
  async upload(id, file, type, uploadedBy) {
    const form = new FormData();
    form.append('file', file);
    form.append('documentType', type === 'Prescription' ? 'PRESCRIPTION' : 'LAB_REPORT');
    form.append('uploadedBy', uploadedBy);
    return request(patientPath(id) + '/documents', { method: 'POST', body: form });
  },
  confirm: (documentId, fields) => put(`/documents/${documentId}/extraction/confirm`, { fields })
};
