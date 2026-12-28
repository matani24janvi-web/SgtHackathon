import { useEffect, useState } from 'react';
import {
  CalendarCheck2,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  MessageSquareText,
  Plus,
  Send,
  XCircle,
} from 'lucide-react';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { makeId } from '../../utils/helpers.js';

// Cheat: Builds default synthetic monthly doctor visits for a patient profile so the calendar works immediately.
function buildInitialAppointments(patient) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const nextMonthDate = new Date(y, now.getMonth() + 1, 10);
  const nm = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}-10`;
  const doc = patient?.doctor?.name || 'Dr. Ananya Deshmukh';
  const clinic = patient?.hospital?.name || 'Family Clinic';

  return [
    {
      id: 'apt-1',
      date: `${y}-${m}-05`,
      time: '10:30 AM',
      doctor: doc,
      clinic,
      purpose: 'Monthly Sugar & BP Checkup',
      status: 'DONE',
    },
    {
      id: 'apt-2',
      date: `${y}-${m}-${String(Math.min(28, now.getDate() + 1)).padStart(2, '0')}`,
      time: '11:00 AM',
      doctor: doc,
      clinic,
      purpose: 'Follow-up Report Review',
      status: 'COMING',
    },
    {
      id: 'apt-3',
      date: nm,
      time: '09:30 AM',
      doctor: doc,
      clinic,
      purpose: 'Next Monthly Visit',
      status: 'PENDING',
    },
  ];
}

// Cheat: Builds the rich formatted WhatsApp or SMS text preview matching the backend MessageTemplateBuilder.
function buildMessageText(channel, patient, apt) {
  const statusLine =
    apt.status === 'COMING'
      ? '✅ *Status:* CONFIRMED — Coming to visit'
      : apt.status === 'NOT_ATTENDING'
      ? '❌ *Status:* NOT ATTENDING — Needs reschedule'
      : apt.status === 'DONE'
      ? '🎉 *Status:* COMPLETED — Visit marked done'
      : '⏳ *Status:* Please confirm attendance';

  if (channel === 'SMS') {
    return (
      `📅 EasyCare Doctor Visit Reminder\n` +
      `------------------------\n` +
      `Patient: ${patient?.name || 'Patient'}\n` +
      `  • 🩺 Doctor: ${apt.doctor}\n` +
      `  • 📆 Date: ${apt.date}\n` +
      `  • ⏰ Time: ${apt.time}\n` +
      `  • 🏥 Clinic: ${apt.clinic}\n` +
      `  • ${statusLine.replace(/\*/g, '')}\n\n` +
      `Reply:\n` +
      `  1 = COMING ✅\n` +
      `  2 = NOT ATTENDING ❌`
    );
  }

  return (
    `💜 *EasyCare — Doctor Visit Check-In*\n` +
    `━━━━━━━━━━━━━━━━━━━━\n\n` +
    `Namaste *${patient?.name || 'Friend'}* 🙏\n` +
    `Here is your appointment reminder:\n\n` +
    `   🩺 *Doctor:* ${apt.doctor}\n` +
    `   📋 *Visit:* ${apt.purpose}\n` +
    `   📆 *Date:* ${apt.date}\n` +
    `   ⏰ *Time:* ${apt.time}\n` +
    `   🏥 *Location:* ${apt.clinic}\n\n` +
    `${statusLine}\n\n` +
    `👇 *Please reply with one option:*\n` +
    `   ✅ *COMING* — I will attend this visit\n` +
    `   ❌ *NOT ATTENDING* — Please reschedule\n\n` +
    `📄 _Carry your verified EasyCare Health Report._\n` +
    `— *Team EasyCare*`
  );
}

// Cheat: Displays a monthly doctor appointments calendar with Coming / Not Attending / Done toggles and rich WhatsApp & SMS previews.
export default function DoctorAppointmentsCalendar({ patient }) {
  const storageKey = `easycare_appointments_${patient.id}`;
  const [appointments, setAppointments] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : buildInitialAppointments(patient);
    } catch {
      return buildInitialAppointments(patient);
    }
  });
  const [previewApt, setPreviewApt] = useState(null);
  const [channel, setChannel] = useState('WHATSAPP');
  const [copied, setCopied] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newTime, setNewTime] = useState('10:30 AM');
  const [newPurpose, setNewPurpose] = useState('Monthly Checkup');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setAppointments(raw ? JSON.parse(raw) : buildInitialAppointments(patient));
    } catch {
      setAppointments(buildInitialAppointments(patient));
    }
  }, [storageKey, patient]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(appointments));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, appointments]);

  // Build current month grid
  const today = new Date();
  const year = today.getFullYear();
  const monthIdx = today.getMonth();
  const monthLabel = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOffset = new Date(year, monthIdx, 1).getDay();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const dayCells = [
    ...Array.from({ length: firstDayOffset }, (_, i) => ({ blank: true, key: `b-${i}` })),
    ...Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const match = appointments.find((a) => a.date === iso);
      return { blank: false, key: iso, dayNum, iso, apt: match };
    }),
  ];

  // Cheat: Updates an appointment's RSVP or completion status (COMING, NOT_ATTENDING, DONE).
  function updateStatus(id, status) {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (previewApt?.id === id) {
      setPreviewApt((prev) => (prev ? { ...prev, status } : null));
    }
  }

  // Cheat: Adds a new monthly or follow-up doctor appointment to the patient's calendar.
  function handleAddVisit(e) {
    e.preventDefault();
    const added = {
      id: makeId('apt'),
      date: newDate,
      time: newTime.trim() || '10:30 AM',
      doctor: patient?.doctor?.name || 'Assigned Doctor',
      clinic: patient?.hospital?.name || 'Family Clinic',
      purpose: newPurpose.trim() || 'Monthly Checkup',
      status: 'PENDING',
    };
    setAppointments((prev) => [...prev, added].sort((a, b) => a.date.localeCompare(b.date)));
    setShowAdd(false);
    setNewPurpose('Monthly Checkup');
  }

  // Cheat: Copies the formatted WhatsApp or SMS message text to clipboard.
  function handleCopy(text) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  }

  const recipientDigits = (
    patient?.emergencyContacts?.[0]?.phone ||
    patient?.doctor?.phone ||
    ''
  ).replace(/[^\d]/g, '');

  const previewText = previewApt ? buildMessageText(channel, patient, previewApt) : '';
  const waHref = `https://wa.me/${recipientDigits}?text=${encodeURIComponent(previewText)}`;
  const smsHref = `sms:${recipientDigits ? `+${recipientDigits}` : ''}?body=${encodeURIComponent(previewText)}`;

  return (
    <section className="bg-white rounded-[24px] border border-[#ECE4F3] shadow-[0_8px_24px_-14px_rgba(46,28,74,0.16)] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-extrabold text-[#1E172E] flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-[#5B2A86]" />
            Doctor Visits Calendar
          </h2>
          <p className="text-[11px] text-[#6E637E] mt-0.5">
            {monthLabel} • Track monthly visits & send WhatsApp/SMS RSVPs
          </p>
        </div>
        <Button size="sm" onClick={() => setShowAdd(true)}>
          <Plus className="w-4 h-4" />
          Add Visit
        </Button>
      </div>

      {/* Compact Month Calendar Grid */}
      <div className="rounded-2xl bg-[#FAF8FC] border border-[#EDE6F5] p-3">
        <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#7B708A] mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {dayCells.map((cell) => {
            if (cell.blank) return <div key={cell.key} />;
            const isToday = cell.dayNum === today.getDate();
            const dotClass =
              cell.apt?.status === 'DONE' || cell.apt?.status === 'COMING'
                ? 'bg-[#0E7C52]'
                : cell.apt?.status === 'NOT_ATTENDING'
                ? 'bg-[#DC2626]'
                : cell.apt
                ? 'bg-[#5B2A86]'
                : '';

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => cell.apt && setPreviewApt(cell.apt)}
                className={`relative h-9 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition ${
                  isToday
                    ? 'bg-[#5B2A86] text-white'
                    : cell.apt
                    ? 'bg-white border border-[#DFD2EC] text-[#1E172E] cursor-pointer hover:border-[#5B2A86]'
                    : 'text-[#5E546E]'
                }`}
              >
                <span>{cell.dayNum}</span>
                {dotClass && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                      isToday ? 'bg-amber-300' : dotClass
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-2.5 text-[10px] font-semibold text-[#645973]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#0E7C52]" /> Coming / Done
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#DC2626]" /> Not Attending
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#5B2A86]" /> Scheduled
          </span>
        </div>
      </div>

      {/* Appointment Cards with Coming / Not Attending / Done + WhatsApp/SMS */}
      <div className="space-y-2.5">
        {appointments.map((apt) => (
          <div
            key={apt.id}
            className={`rounded-2xl border p-3.5 space-y-2.5 ${
              apt.status === 'DONE'
                ? 'bg-[#F1FBF6] border-[#C9E8D8]'
                : apt.status === 'COMING'
                ? 'bg-[#F4FBF8] border-[#CBE6D9]'
                : apt.status === 'NOT_ATTENDING'
                ? 'bg-[#FEF3F2] border-[#F6CACA]'
                : 'bg-white border-[#EAE2F2]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#1E172E]">{apt.purpose}</p>
                <p className="text-xs text-[#645973]">
                  {apt.date} • {apt.time} • {apt.doctor}
                </p>
              </div>
              <span
                className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                  apt.status === 'DONE'
                    ? 'bg-[#0E7C52] text-white'
                    : apt.status === 'COMING'
                    ? 'bg-[#E6F6EE] text-[#0E7C52]'
                    : apt.status === 'NOT_ATTENDING'
                    ? 'bg-[#FDECEC] text-[#C82828]'
                    : 'bg-[#F2EBF9] text-[#5B2A86]'
                }`}
              >
                {apt.status === 'DONE'
                  ? 'Done'
                  : apt.status === 'COMING'
                  ? 'Coming'
                  : apt.status === 'NOT_ATTENDING'
                  ? 'Not Attending'
                  : 'Pending'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => updateStatus(apt.id, 'COMING')}
                className={`py-1.5 px-1 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 cursor-pointer transition ${
                  apt.status === 'COMING'
                    ? 'bg-[#0E7C52] border-[#0E7C52] text-white'
                    : 'bg-white border-[#BFE2D0] text-[#0E7C52]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Coming
              </button>
              <button
                type="button"
                onClick={() => updateStatus(apt.id, 'NOT_ATTENDING')}
                className={`py-1.5 px-1 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 cursor-pointer transition ${
                  apt.status === 'NOT_ATTENDING'
                    ? 'bg-[#C82828] border-[#C82828] text-white'
                    : 'bg-white border-[#F2C3C3] text-[#C82828]'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                Not Going
              </button>
              <button
                type="button"
                onClick={() => updateStatus(apt.id, 'DONE')}
                className={`py-1.5 px-1 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 cursor-pointer transition ${
                  apt.status === 'DONE'
                    ? 'bg-[#5B2A86] border-[#5B2A86] text-white'
                    : 'bg-white border-[#D6C4EA] text-[#5B2A86]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                Done
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setPreviewApt(apt);
                setChannel('WHATSAPP');
              }}
              className="w-full py-2 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#0F6E3D] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <MessageCircle className="w-4 h-4" />
              Send Rich WhatsApp / SMS RSVP
            </button>
          </div>
        ))}
      </div>

      {/* Rich WhatsApp & SMS Preview Modal */}
      <Modal
        isOpen={!!previewApt}
        onClose={() => setPreviewApt(null)}
        title="WhatsApp & SMS Template Preview"
      >
        {previewApt && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#F3EEF8] rounded-full">
              <button
                type="button"
                onClick={() => setChannel('WHATSAPP')}
                className={`py-2 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  channel === 'WHATSAPP' ? 'bg-[#0E7C52] text-white shadow-sm' : 'text-[#5A4F6B]'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Template
              </button>
              <button
                type="button"
                onClick={() => setChannel('SMS')}
                className={`py-2 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  channel === 'SMS' ? 'bg-[#5B2A86] text-white shadow-sm' : 'text-[#5A4F6B]'
                }`}
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                SMS Template
              </button>
            </div>

            {/* Authentic Bubble Preview */}
            <div
              className={`rounded-2xl overflow-hidden border shadow-sm ${
                channel === 'WHATSAPP'
                  ? 'bg-[#DCF8C6] border-[#B9E29A]'
                  : 'bg-[#F4F2F8] border-[#DBD2E8]'
              }`}
            >
              {channel === 'WHATSAPP' && (
                <img
                  src="/welcome-bg.jpg"
                  alt="EasyCare banner"
                  className="w-full h-28 object-cover object-[center_20%]"
                />
              )}
              <pre className="p-3.5 text-xs leading-relaxed whitespace-pre-wrap font-sans text-[#1E1E1E] m-0">
                {previewText}
              </pre>
              {channel === 'WHATSAPP' && (
                <div className="grid grid-cols-2 border-t border-[#B9E29A] bg-white/80 divide-x divide-[#B9E29A]">
                  <button
                    type="button"
                    onClick={() => updateStatus(previewApt.id, 'COMING')}
                    className="py-2.5 text-xs font-extrabold text-[#0E7C52] hover:bg-emerald-50 cursor-pointer"
                  >
                    ✅ COMING
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(previewApt.id, 'NOT_ATTENDING')}
                    className="py-2.5 text-xs font-extrabold text-[#C82828] hover:bg-red-50 cursor-pointer"
                  >
                    ❌ NOT ATTENDING
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy(previewText)}
                className="py-2.5 px-3 rounded-xl border border-[#D8CFE4] bg-white text-xs font-bold text-[#3B2E4D] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
              <a
                href={channel === 'WHATSAPP' ? waHref : smsHref}
                target={channel === 'WHATSAPP' ? '_blank' : undefined}
                rel={channel === 'WHATSAPP' ? 'noopener noreferrer' : undefined}
                className={`py-2.5 px-3 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                  channel === 'WHATSAPP' ? 'bg-[#0E7C52]' : 'bg-[#5B2A86]'
                }`}
              >
                <Send className="w-4 h-4" />
                Open {channel === 'WHATSAPP' ? 'WhatsApp' : 'SMS'}
              </a>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Visit Modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        title="Schedule Doctor Visit"
      >
        <form onSubmit={handleAddVisit} className="space-y-3.5">
          <input
            required
            placeholder="Visit Purpose (e.g. Monthly BP Checkup)"
            value={newPurpose}
            onChange={(e) => setNewPurpose(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#DCD5CC]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-[#DCD5CC]"
            />
            <input
              required
              placeholder="10:30 AM"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-[#DCD5CC]"
            />
          </div>
          <Button type="submit" size="lg" className="w-full">
            Save Appointment
          </Button>
        </form>
      </Modal>
    </section>
  );
}
