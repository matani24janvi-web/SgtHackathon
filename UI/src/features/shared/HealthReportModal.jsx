import { Building2, Phone, QrCode, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import ReportQrCode from '../../components/ReportQrCode.jsx';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { calculateAdherence } from '../../utils/helpers.js';
import { getText } from '../../data/translations.js';

// Cheat: Displays a shareable generated health report with verified labs, adherence, doctor questions, and QR preview.
export default function HealthReportModal({ isOpen, onClose, patient, lang, onGenerateReport, onShareReport, onDoctorQuestions }) {
  const t = getText(lang);
  const [report, setReport] = useState(null);
  const [shareUrl, setShareUrl] = useState('');
  const [questions, setQuestions] = useState([]);
  if (!patient) return null;

  const adherence = calculateAdherence(patient.medicines);
  const latestLab = patient.labHistory[patient.labHistory.length - 1];
  const latestQuestions = questions.length ? questions : patient.summaries[0]?.doctorQuestions || [];

  // Cheat: Generate a saved report first, then request its consultation questions or share link.
  async function generate() {
    const result = await onGenerateReport(patient.id);
    if (!result) return;
    setReport(result);
    setShareUrl('');
    const suggestions = await onDoctorQuestions(patient.id, result.reportId);
    setQuestions(suggestions?.questions || []);
  }
  async function share() {
    if (!report) return;
    const url = await onShareReport(patient.id, report.reportId);
    if (url) setShareUrl(url);
  }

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
            <p className="text-xs text-slate-500">Latest reading</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {latestLab ? Object.values(latestLab.metrics || {})[0]?.label || '—' : '—'}
            </p>
            <p className="text-xs text-slate-500">{latestLab ? Object.values(latestLab.metrics || {})[0]?.unit : ''}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
            <p className="text-xs text-slate-500">Recorded value</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {latestLab ? latestLab[Object.keys(latestLab.metrics || {})[0]] ?? '—' : '—'}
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
          <div className="w-24 h-24 rounded-2xl bg-white text-slate-900 flex items-center justify-center shrink-0">
            {shareUrl ? <ReportQrCode value={shareUrl} size={88} /> : <QrCode className="w-16 h-16" />}
          </div>
          <div className="text-center sm:text-left">
            <p className="font-bold text-slate-900">Health report sharing</p>
            <p className="text-xs text-slate-500 mt-1">
              Generate a report, then create a link valid for 60 minutes.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" onClick={generate}>Generate saved report</Button>
              {report && <Button size="sm" onClick={share}>Create share link</Button>}
            </div>
            {report && <p className="text-xs mt-2 whitespace-pre-line">{report.summary}</p>}
            {shareUrl && <a className="text-xs underline break-all" href={shareUrl}>{shareUrl}</a>}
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
