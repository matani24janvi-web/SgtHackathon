import { Building2, Phone, QrCode, ShieldCheck } from 'lucide-react';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { calculateAdherence } from '../../utils/helpers.js';
import { getText } from '../../data/translations.js';

// Cheat: Displays a shareable generated health report with verified labs, adherence, doctor questions, and QR preview.
export default function HealthReportModal({ isOpen, onClose, patient, lang }) {
  const t = getText(lang);
  if (!patient) return null;

  const adherence = calculateAdherence(patient.medicines);
  const latestLab = patient.labHistory[patient.labHistory.length - 1];
  const latestQuestions = patient.summaries[0]?.doctorQuestions || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generated Health Report" maxWidth="max-w-2xl">
      <div className="space-y-5">
        <div className="bg-[#EEF0FB] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-[#2E328A]">{patient.name}</h3>
            <p className="text-sm text-slate-700">
              Age {patient.age} • Blood Group {patient.bloodGroup} • Allergies: {patient.allergies}
            </p>
          </div>
          <Badge tone="green">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Data Only
          </Badge>
        </div>

        {/* Snapshot cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Adherence Today</p>
            <p className="text-2xl font-extrabold text-slate-900">{adherence.percent}%</p>
            <p className="text-xs text-slate-500">
              {adherence.taken}/{adherence.total} doses taken
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Latest Fasting Sugar</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {latestLab ? `${latestLab.fastingSugar}` : '—'}
            </p>
            <p className="text-xs text-slate-500">mg/dL</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
            <p className="text-xs text-slate-500">Latest HbA1c</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {latestLab ? `${latestLab.hba1c}%` : '—'}
            </p>
            <p className="text-xs text-slate-500">Verified</p>
          </div>
        </div>

        {/* Active medicines */}
        <div>
          <h4 className="font-bold text-slate-900 mb-2">Active Confirmed Medicines</h4>
          <div className="space-y-2">
            {patient.medicines.length === 0 ? (
              <p className="text-sm text-slate-500">No active medicines configured yet.</p>
            ) : (
              patient.medicines.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                >
                  <span className="font-semibold text-slate-900">
                    {m.name} — {m.dosage}
                  </span>
                  <span className="text-slate-500">
                    {m.slot} ({m.time})
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Doctor consultation questions */}
        {latestQuestions.length > 0 && (
          <div>
            <h4 className="font-bold text-slate-900 mb-2">{t.doctorQuestions}</h4>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              {latestQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
        )}

        {/* QR share box & hospital delivery note */}
        <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-24 h-24 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <QrCode className="w-16 h-16" />
          </div>
          <div className="text-center sm:text-left">
            <p className="font-bold text-slate-900">Secure QR Report Share (Demo Token)</p>
            <p className="text-xs text-slate-500 mt-1">
              Token valid for 24 hrs • Assigned doctor: {patient.doctor?.name}
            </p>
            {patient.hospital && (
              <p className="text-xs font-medium text-[#2E328A] mt-2 flex items-center justify-center sm:justify-start gap-1">
                <Building2 className="w-3.5 h-3.5" />
                {t.hospitalNote}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-end">
          {patient.doctor?.phone && (
            <a href={`tel:${patient.doctor.phone}`}>
              <Button variant="outline">
                <Phone className="w-4 h-4" />
                {t.callDoctor}
              </Button>
            </a>
          )}
          <Button onClick={() => window.print()}>Print / Save PDF</Button>
        </div>
      </div>
    </Modal>
  );
}
