import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { getConfidenceBadge } from '../../utils/helpers.js';
import { getText } from '../../data/translations.js';

function normalizeReminderTime(raw, slot = 'Morning') {
  const s = String(raw || '').trim();
  if (!s) return '';
  const match = s.match(/^(\d{1,2})(?:[:.](\d{1,2}))?\s*(AM|PM)?$/i);
  if (!match) return null;
  let hour = parseInt(match[1], 10);
  const mins = match[2] !== undefined ? parseInt(match[2], 10) : 0;
  if (mins < 0 || mins > 59) return null;
  let period = match[3] ? match[3].toUpperCase() : null;
  if (hour === 0) {
    hour = 12;
    period = period || 'AM';
  } else if (hour >= 13 && hour <= 23) {
    hour -= 12;
    period = 'PM';
  } else if (hour < 1 || hour > 12) {
    return null;
  }
  if (!period) {
    if (slot === 'Afternoon' || slot === 'Evening' || slot === 'Night' || hour === 12) {
      period = 'PM';
    } else {
      period = 'AM';
    }
  }
  return `${String(hour).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

// Cheat: Displays extracted lab or medicine fields so the user verifies and fixes blurry values before saving.
export default function VerificationScreen({ extraction, lang, onCancel, onConfirm }) {
  const t = getText(lang);
  const [labs, setLabs] = useState(extraction?.labs || []);
  const [medicines, setMedicines] = useState(extraction?.medicines || []);

  if (!extraction) return null;

  // Check if any required lab value or medicine dosage is still blank
  const hasBlankLab = labs.some((l) => !String(l.name || '').trim() || !String(l.value || '').trim());
  const hasBlankMed = medicines.some(
    (m) => !String(m.name).trim() || !String(m.dosage).trim() || !String(m.time || '').trim()
  );
  const invalidTime = medicines.some(m => !normalizeReminderTime(m.time, m.slot));
  const cannotSave = (!labs.length && !medicines.length) || hasBlankLab || hasBlankMed || invalidTime;

  // Cheat: Add another blank field for the user to transcribe from the original document.
  function addLab() {
    setLabs(prev => [...prev, { id: crypto.randomUUID(), name: '', value: '', unit: '', refRange: '', confidence: 0 }]);
  }
  function addMedicine() {
    setMedicines(prev => [...prev, { id: crypto.randomUUID(), name: '', dosage: '', time: '', slot: 'Morning', instruction: '', confidence: 0 }]);
  }

  // Cheat: Updates a single lab test field while the user edits it manually.
  function updateLab(id, field, value) {
    setLabs((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  }

  // Cheat: Updates a single extracted medicine field while the user edits it manually.
  function updateMed(id, field, value) {
    setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  }

  // Cheat: Sends confirmed, human-verified data back to the dashboard to save.
  function handleConfirm() {
    if (cannotSave) return;
    onConfirm({
      file: extraction.file,
      docName: extraction.docName,
      docType: extraction.docType,
      labs,
      medicines: medicines.map(m => ({
        ...m,
        slot: m.slot || 'Morning',
        time: normalizeReminderTime(m.time, m.slot || 'Morning') || m.time,
      })),
    });
  }

  return (
    <Modal isOpen={true} onClose={onCancel} title={t.verifyTitle} maxWidth="max-w-2xl">
      <div className="space-y-4">
        {/* Safety banner */}
        <div
          className={`p-3.5 rounded-2xl border flex gap-3 text-sm ${
            extraction.isBlurry
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">{extraction.docName}</p>
            <p className="mt-0.5">{t.verifyWarning}</p>
          </div>
        </div>

        {/* Extracted Lab Results */}
        {labs.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">Extracted Lab Results</h3>
            {labs.map((lab) => {
              const badge = getConfidenceBadge(lab.confidence);
              const missing = !String(lab.value).trim();
              return (
                <div
                  key={lab.id}
                  className={`p-4 rounded-2xl border-2 space-y-2.5 ${
                    missing
                      ? 'border-red-400 bg-red-50/60'
                      : lab.confidence < 0.85
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input aria-label="Lab test name" placeholder="Lab test name" value={lab.name}
                      onChange={e => updateLab(lab.id, 'name', e.target.value)}
                      className="flex-1 min-w-0 font-bold border rounded-lg px-2 py-1" />
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  {lab.issue && (
                    <p className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      {lab.issue}
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Value *
                      </label>
                      <input
                        value={lab.value}
                        onChange={(e) => updateLab(lab.id, 'value', e.target.value)}
                        placeholder="Enter value"
                        className={`w-full px-3 py-2 rounded-xl border-2 text-base font-bold ${
                          missing ? 'border-red-500 bg-white' : 'border-slate-200 bg-white'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Unit
                      </label>
                      <input
                        value={lab.unit}
                        onChange={(e) => updateLab(lab.id, 'unit', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Ref. Range
                      </label>
                      <input
                        value={lab.refRange}
                        onChange={(e) => updateLab(lab.id, 'refRange', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            <button type="button" onClick={addLab} className="text-sm font-bold text-purple-800">+ Add lab result</button>
          </div>
        )}

        {/* Extracted Medicines */}
        {medicines.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Extracted Medicines (Reminder activates only after confirm)
            </h3>
            {medicines.map((med) => {
              const badge = getConfidenceBadge(med.confidence);
              const missing = !String(med.dosage).trim();
              return (
                <div
                  key={med.id}
                  className={`p-4 rounded-2xl border-2 space-y-2.5 ${
                    missing
                      ? 'border-red-400 bg-red-50/60'
                      : med.confidence < 0.85
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{med.name || 'Medicine to verify'}</span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  {med.issue && (
                    <p className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      {med.issue}
                    </p>
                  )}

                  <label className="block text-xs font-semibold">Reminder time (e.g. 8 or 12)
                    <input
                      placeholder="8 or 08:00 AM"
                      value={med.time || ''}
                      onChange={e => updateMed(med.id, 'time', e.target.value)}
                      onBlur={e => {
                        const formatted = normalizeReminderTime(e.target.value, med.slot);
                        if (formatted) updateMed(med.id, 'time', formatted);
                      }}
                      className="w-full px-3 py-2 rounded-xl border bg-white"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Medicine Name *
                      </label>
                      <input
                        value={med.name}
                        onChange={(e) => updateMed(med.id, 'name', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Dosage *
                      </label>
                      <input
                        value={med.dosage}
                        onChange={(e) => updateMed(med.id, 'dosage', e.target.value)}
                        placeholder="Required (e.g. 5 mg)"
                        className={`w-full px-3 py-2 rounded-xl border-2 text-sm font-bold ${
                          missing ? 'border-red-500 bg-white' : 'border-slate-200 bg-white'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Time Slot *
                      </label>
                      <select
                        value={med.slot || 'Morning'}
                        onChange={(e) => updateMed(med.id, 'slot', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                      >
                        <option value="Morning">Morning</option>
                        <option value="Afternoon">Afternoon</option>
                        <option value="Night">Night</option>
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
            <button type="button" onClick={addMedicine} className="text-sm font-bold text-purple-800">+ Add medicine</button>
          </div>
        )}

        {cannotSave && (
          <p className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            Please fill in all blank highlighted values/dosages before confirming. We never save guessed medical data.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button variant="outline" size="lg" onClick={onCancel} className="sm:w-1/3">
            Cancel
          </Button>
          <Button
            variant="success"
            size="lg"
            disabled={cannotSave}
            onClick={handleConfirm}
            className="sm:flex-1"
          >
            <CheckCircle2 className="w-5 h-5" />
            {t.confirmSave}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
