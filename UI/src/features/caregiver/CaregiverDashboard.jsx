import { useState } from 'react';
import {
  Bell,
  ChevronDown,
  FileBarChart2,
  Globe,
  Home,
  LogOut,
  Phone,
  Pill,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UploadCloud,
  Users,
} from 'lucide-react';
import BottomNav from '../../components/BottomNav.jsx';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import AvatarRing from '../../components/AvatarRing.jsx';
import DoseTimeline from '../../components/DoseTimeline.jsx';
import TrendChart from '../../components/TrendChart.jsx';
import EmergencySideButtons from '../../components/EmergencySideButtons.jsx';
import Modal from '../../components/Modal.jsx';
import DocumentUploadModal from '../shared/DocumentUploadModal.jsx';
import VerificationScreen from '../shared/VerificationScreen.jsx';
import ReportSummaryCard from '../shared/ReportSummaryCard.jsx';
import HealthReportModal from '../shared/HealthReportModal.jsx';
import FamilyVoiceReminder from '../shared/FamilyVoiceReminder.jsx';
import DoctorAppointmentsCalendar from '../shared/DoctorAppointmentsCalendar.jsx';
import AddMedicineModal from './AddMedicineModal.jsx';
import ManagePatientModal from './ManagePatientModal.jsx';
import { calculateAdherence, getDaysRemaining } from '../../utils/helpers.js';
import { LANGUAGES, getText } from '../../data/translations.js';

// Cheat: Independent Caregiver Dashboard styled directly after the Behance reference with family avatar rings, plum hero card, refills, timeline, and AI insights.
export default function CaregiverDashboard({
  caregiverName,
  patients,
  activePatientId,
  onSelectPatient,
  lang,
  onLangChange,
  onSwitchRole,
  onDoseAction,
  onConfirmExtraction,
  onAddMedicine,
  onAddPatient,
  onAddCaregiverLink,
  onSaveFamilyVoiceClip,
}) {
  const t = getText(lang);
  const [activeTab, setActiveTab] = useState('home');
  const [showUpload, setShowUpload] = useState(false);
  const [pendingExtraction, setPendingExtraction] = useState(null);
  const [showAddMed, setShowAddMed] = useState(false);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const [newCaregiverName, setNewCaregiverName] = useState('');

  const patient = patients.find((p) => p.id === activePatientId) || patients[0];
  const caregiverFirst = (caregiverName || 'Priya').split(' ')[0];
  const patientFirst = patient.name.split(' ')[0];

  // Cross-family totals matching the reference "3 things need you today" hero card
  const allDoses = patients.flatMap((p) =>
    p.medicines.map((m) => ({ ...m, patientId: p.id, patientFirst: p.name.split(' ')[0] }))
  );
  const totalTaken = allDoses.filter((m) => m.status === 'taken').length;
  const totalDoses = allDoses.length;
  const familyPct = totalDoses ? Math.round((totalTaken / totalDoses) * 100) : 0;

  const allLowStock = patients.flatMap((p) =>
    p.medicines
      .filter((m) => getDaysRemaining(m.stockCount, m.dosesPerDay) <= 7)
      .map((m) => ({ ...m, patientName: p.name.split(' ')[0], days: getDaysRemaining(m.stockCount, m.dosesPerDay) }))
  );
  const allAlerts = allDoses.filter((m) => m.status === 'skipped' || m.status === 'pending');
  const urgentTaskCount = allAlerts.length + allLowStock.length;
  const nextFamilyDose = allDoses.find((m) => m.status === 'pending' || m.status === 'snoozed');

  const dateLabel = new Date()
    .toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })
    .toUpperCase();

  const navItems = [
    { id: 'home', label: t.overview, icon: Home },
    { id: 'medicines', label: 'Doses', icon: Pill },
    { id: 'insights', label: 'Insights', icon: Sparkles },
    { id: 'family', label: 'Family', icon: Users },
  ];

  // Cheat: Links another family member with consent-based view-only permissions.
  function handleLinkCaregiver(e) {
    e.preventDefault();
    if (!newCaregiverName.trim()) return;
    onAddCaregiverLink(patient.id, {
      name: newCaregiverName.trim(),
      role: 'Family Viewer',
      consent: 'Alerts & Trends Only',
    });
    setNewCaregiverName('');
  }

  return (
    <div className="min-h-screen app-aura pb-40 md:pb-28">
      {/* Floating pill header matching EasyCare plum-and-cream theme */}
      <header className="sticky top-0 z-30 px-4 pt-3 pb-2 pointer-events-none">
        <div className="pointer-events-auto max-w-4xl mx-auto bg-white/85 backdrop-blur-lg border border-[#EAE0F3] shadow-[0_10px_28px_-14px_rgba(68,26,110,0.22)] rounded-full px-2.5 sm:px-3.5 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('family')}
            className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#5B2A86] hover:bg-[#4B2071] text-white shadow-sm cursor-pointer transition"
          >
            <div className="flex -space-x-2">
              {patients.slice(0, 3).map((p) =>
                p.avatar ? (
                  <img
                    key={p.id}
                    src={p.avatar}
                    alt={p.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-[#5B2A86]"
                  />
                ) : (
                  <span
                    key={p.id}
                    className="w-7 h-7 rounded-full bg-white/25 ring-2 ring-[#5B2A86] flex items-center justify-center text-xs font-bold"
                  >
                    {p.name[0]}
                  </span>
                )
              )}
            </div>
            <span className="text-sm font-bold">Family</span>
            <ChevronDown className="w-4 h-4 text-purple-200" />
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 bg-[#F5EEFB] border border-[#E5D7F3] rounded-full px-3 py-1.5">
              <Globe className="w-3.5 h-3.5 text-[#5B2A86]" />
              <select
                value={lang}
                onChange={(e) => onLangChange(e.target.value)}
                aria-label="Language"
                className="bg-transparent text-xs font-bold text-[#3B1760] focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('insights')}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-full bg-[#F8F5FC] hover:bg-[#EFE7FA] border border-[#E6DCF2] flex items-center justify-center text-[#4C2370] cursor-pointer transition"
            >
              <Bell className="w-4 h-4" />
              {urgentTaskCount > 0 && (
                <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#E04F33] ring-2 ring-white" />
              )}
            </button>

            <img
              src="/avatar-priya.jpg"
              alt={caregiverName}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-[#E5D7F3] hidden sm:block"
            />

            <button
              type="button"
              onClick={onSwitchRole}
              title="Switch Dashboard"
              className="w-9 h-9 rounded-full bg-[#F8F5FC] hover:bg-[#EFE7FA] border border-[#E6DCF2] flex items-center justify-center text-[#4C2370] cursor-pointer transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-2 space-y-6">
        {activeTab === 'home' && (
          <>
            {/* Greeting */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F1630] tracking-tight leading-tight">
                  {t.goodMorning},{' '}
                  <span className="text-[#6C339E]">{caregiverFirst}</span>
                </h1>
                <p className="text-xs sm:text-sm text-[#6B5F7A] mt-0.5">
                  Independent caregiver workspace • no hospital setup required
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setShowUpload(true)}>
                  <UploadCloud className="w-4 h-4" />
                  {t.uploadShort}
                </Button>
                <Button variant="pillOutline" size="sm" onClick={() => setShowReport(true)}>
                  <FileBarChart2 className="w-4 h-4" />
                  Report
                </Button>
              </div>
            </div>

            {/* Hero Plum Summary Card matching screen 1 of reference */}
            <section className="hero-plum rounded-[30px] p-5 sm:p-6 text-white shadow-[0_18px_40px_-14px_rgba(68,26,110,0.55)]">
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold tracking-wider text-purple-100">
                    TODAY • {dateLabel}
                  </span>
                  <p className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight leading-none">
                    {urgentTaskCount} {urgentTaskCount === 1 ? 'thing' : 'things'}
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base text-purple-100 font-medium">
                    need you today
                  </p>
                </div>

                <img
                  src="/pillbox-3d.jpg"
                  alt="Pill organizer"
                  className="w-24 h-24 sm:w-32 sm:h-32 object-contain rounded-2xl mix-blend-lighten shrink-0 -mt-1 -mr-1 select-none"
                />
              </div>

              <div className="relative z-10 mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{ width: `${familyPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-purple-100 shrink-0">
                  {totalTaken} of {totalDoses} done
                </span>
              </div>

              {nextFamilyDose && (
                <div className="relative z-10 mt-4 bg-white rounded-[22px] p-3 sm:p-3.5 text-[#1F1630] shadow-lg flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src="/bottle-3d.jpg"
                      alt="Medicine bottle"
                      className="w-11 h-11 rounded-xl object-contain bg-[#FBF8FE] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm sm:text-base truncate">
                        {nextFamilyDose.name} {nextFamilyDose.dosage}
                      </p>
                      <p className="text-xs text-[#7A6F8B] truncate">
                        {nextFamilyDose.patientFirst} • due {nextFamilyDose.time}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="!px-5 !py-2.5 shrink-0"
                    onClick={() =>
                      onDoseAction(nextFamilyDose.patientId, nextFamilyDose.id, 'taken')
                    }
                  >
                    Mark taken
                  </Button>
                </div>
              )}
            </section>

            {/* Also today — Refills & Upload reminders (matches screen 1) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xl font-extrabold text-[#1F1630]">Also today</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('medicines')}
                  className="text-sm font-bold text-[#6C339E] cursor-pointer"
                >
                  See all
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {allLowStock.slice(0, 2).map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/95 rounded-[24px] border border-[#EFE8F6] shadow-[0_8px_24px_-12px_rgba(72,38,108,0.16)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src="/bottle-3d.jpg"
                        alt="Refill bottle"
                        className="w-12 h-12 rounded-2xl object-contain bg-[#FAF6FD] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-sm sm:text-base text-[#1F1630] truncate">
                          {item.name} refill
                        </p>
                        <p className="text-xs text-[#7A6F8B] truncate">
                          {item.patientName} • {item.days} days left • {item.stockCount} pills
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="pillOutline"
                      size="sm"
                      className="shrink-0"
                      onClick={() => setActiveTab('medicines')}
                    >
                      Refill
                    </Button>
                  </div>
                ))}

                <div className="bg-white/95 rounded-[24px] border border-[#EFE8F6] shadow-[0_8px_24px_-12px_rgba(72,38,108,0.16)] p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[#F2EAF9] text-[#5B2A86] flex items-center justify-center shrink-0">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm sm:text-base text-[#1F1630] truncate">
                        Scan report or Rx
                      </p>
                      <p className="text-xs text-[#7A6F8B] truncate">
                        Try blurry verification safety test
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="pillOutline"
                    size="sm"
                    className="shrink-0"
                    onClick={() => setShowUpload(true)}
                  >
                    Upload
                  </Button>
                </div>
              </div>
            </section>

            {/* Family circular avatar strip with progress rings (exact match to reference!) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xl font-extrabold text-[#1F1630]">Family</h2>
                <span className="text-xs font-semibold text-[#7A6F8B]">
                  Tap to switch patient
                </span>
              </div>

              <div className="flex items-start gap-4 overflow-x-auto pb-2 px-1">
                {patients.map((p) => {
                  const adh = calculateAdherence(p.medicines);
                  const isActive = p.id === patient.id;
                  const low = p.medicines.some(
                    (m) => getDaysRemaining(m.stockCount, m.dosesPerDay) <= 7
                  );
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPatient(p.id)}
                      className="flex flex-col items-center gap-1.5 shrink-0 w-20 cursor-pointer"
                    >
                      <AvatarRing
                        src={p.avatar}
                        name={p.name}
                        percent={adh.percent}
                        size={68}
                        active={isActive}
                      />
                      <span
                        className={`text-sm font-bold leading-tight truncate w-full text-center ${
                          isActive ? 'text-[#5B2A86]' : 'text-[#1F1630]'
                        }`}
                      >
                        {p.name.split(' ')[0]}
                      </span>
                      <span className="text-[11px] text-[#7A6F8B] leading-tight truncate w-full text-center">
                        {low ? 'Refill soon' : `${adh.percent}% today`}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setShowAddPatient(true)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-20 cursor-pointer"
                >
                  <div className="w-[68px] h-[68px] rounded-full border-2 border-dashed border-[#CCB9E0] bg-white/70 hover:bg-[#F3EBFA] flex items-center justify-center text-[#5B2A86] transition">
                    <Plus className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-[#5B2A86]">Add</span>
                  <span className="text-[11px] text-[#7A6F8B]">Patient</span>
                </button>
              </div>
            </section>

            {/* Worth a look — AI Insight card preview */}
            {patient.summaries[0] && (
              <section className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xl font-extrabold text-[#1F1630]">Worth a look</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('insights')}
                    className="text-sm font-bold text-[#6C339E] cursor-pointer"
                  >
                    See all
                  </button>
                </div>
                <ReportSummaryCard
                  summary={patient.summaries[0]}
                  patient={patient}
                  lang={lang}
                />
              </section>
            )}
          </>
        )}

        {activeTab === 'medicines' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1630]">
                  {patientFirst}, <span className="text-[#6C339E]">today</span>
                </h1>
                <p className="text-xs text-[#6B5F7A]">
                  {patient.onboardingSource === 'CAREGIVER'
                    ? 'Caregiver-created profile (no hospital required)'
                    : 'Hospital initial setup'}
                </p>
              </div>
              <Button size="sm" onClick={() => setShowAddMed(true)}>
                <Plus className="w-4 h-4" />
                {t.addMedicine}
              </Button>
            </div>

            <FamilyVoiceReminder
              patientId={patient.id}
              clip={patient.familyVoiceClip}
              mode="caregiver"
              onSave={(clipDataUrl) => onSaveFamilyVoiceClip(patient.id, clipDataUrl)}
            />

            <DoseTimeline
              medicines={patient.medicines}
              lang={lang}
              alwaysExpandDue={true}
              onDoseAction={(medId, status) => onDoseAction(patient.id, medId, status)}
            />

            <TrendChart labHistory={patient.labHistory} title={`${patientFirst}'s Lab Trends`} />
            <DoctorAppointmentsCalendar patient={patient} />
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1630]">
                Worth a <span className="text-[#6C339E]">look</span>
              </h1>
              <Button size="sm" onClick={() => setShowUpload(true)}>
                <UploadCloud className="w-4 h-4" />
                {t.uploadShort}
              </Button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFF6F2] border border-[#F2D5C9] text-sm text-[#6B3B28]">
              <strong>Safety:</strong> EasyCare never changes a dose or gives diagnoses. Ask a doctor before skipping or doubling any medicine.
            </div>

            {patient.summaries.length === 0 ? (
              <Card className="text-center py-8 text-[#6B5F7A]">
                Upload and verify a lab report for {patientFirst} to generate insights.
              </Card>
            ) : (
              patient.summaries.map((sum) => (
                <ReportSummaryCard key={sum.id} summary={sum} patient={patient} lang={lang} />
              ))
            )}

            <TrendChart labHistory={patient.labHistory} title={`${patientFirst}'s Lab Trends`} />
          </div>
        )}

        {activeTab === 'family' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="space-y-3">
              <h3 className="text-lg font-extrabold text-[#1F1630] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0E7C52]" />
                Linked Caregivers & Consent
              </h3>
              <div className="space-y-2">
                {patient.caregivers.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[#FAF7FC] border border-[#EFE8F6] flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#1F1630]">{c.name}</p>
                      <p className="text-xs text-[#6B5F7A]">{c.role}</p>
                    </div>
                    <Badge tone="brand">{c.consent}</Badge>
                  </div>
                ))}
              </div>
              <form onSubmit={handleLinkCaregiver} className="flex gap-2 pt-2">
                <input
                  value={newCaregiverName}
                  onChange={(e) => setNewCaregiverName(e.target.value)}
                  placeholder="Invite family member name"
                  className="flex-1 px-3.5 py-2.5 rounded-full border border-[#DFD2EC] text-sm"
                />
                <Button type="submit" size="sm">
                  Invite
                </Button>
              </form>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-lg font-extrabold text-[#1F1630]">
                Doctor & Emergency Contacts
              </h3>
              {patient.doctor?.name && (
                <div className="p-3 rounded-2xl bg-[#EBF8F2] border border-[#C6EBD8] flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-[#1F1630]">{patient.doctor.name}</p>
                    <p className="text-xs text-[#4F6D60]">{patient.doctor.specialty}</p>
                  </div>
                  {patient.doctor.phone && (
                    <a
                      href={`tel:${patient.doctor.phone}`}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#0E7C52] text-white text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                  )}
                </div>
              )}

              {patient.emergencyContacts.map((ec) => (
                <div
                  key={ec.id}
                  className="p-3 rounded-2xl bg-[#FAF7FC] border border-[#EFE8F6] flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-sm text-[#1F1630]">{ec.name}</p>
                    <p className="text-xs text-[#6B5F7A]">{ec.relation}</p>
                  </div>
                  <a
                    href={`tel:${ec.phone}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#5B2A86] text-white text-xs font-bold"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {ec.phone}
                  </a>
                </div>
              ))}
            </Card>
          </div>
        )}
      </main>

      <EmergencySideButtons
        primaryFamilyContact={patient.emergencyContacts.find((c) => c.phone !== '108') || patient.emergencyContacts[0]}
        onSOSClick={() => setShowSOS(true)}
      />

      <BottomNav items={navItems} activeTab={activeTab} onChange={setActiveTab} />

      <Modal isOpen={showSOS} onClose={() => setShowSOS(false)} title="SOS Emergency Calling">
        <p className="text-sm text-[#6B5F7A] mb-4">
          Tap any button below to call immediately for {patientFirst}.
        </p>
        <div className="space-y-3">
          {patient.emergencyContacts.map((ec) => (
            <a
              key={ec.id}
              href={`tel:${ec.phone}`}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-[#C82828] hover:bg-[#A61E1E] text-white font-bold text-lg shadow"
            >
              <div>
                <p>{ec.name}</p>
                <p className="text-xs text-red-100 font-medium">{ec.relation}</p>
              </div>
              <span className="inline-flex items-center gap-2">
                <Phone className="w-5 h-5" />
                {ec.phone}
              </span>
            </a>
          ))}
        </div>
      </Modal>

      <DocumentUploadModal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onExtractReady={(data) => {
          setShowUpload(false);
          setPendingExtraction(data);
        }}
      />

      {pendingExtraction && (
        <VerificationScreen
          extraction={pendingExtraction}
          lang={lang}
          onCancel={() => setPendingExtraction(null)}
          onConfirm={(verified) => {
            onConfirmExtraction(patient.id, verified);
            setPendingExtraction(null);
          }}
        />
      )}

      <AddMedicineModal
        isOpen={showAddMed}
        onClose={() => setShowAddMed(false)}
        onAdd={(med) => onAddMedicine(patient.id, med)}
      />

      <ManagePatientModal
        isOpen={showAddPatient}
        onClose={() => setShowAddPatient(false)}
        caregiverName={caregiverName}
        onSave={(newPat) => {
          onAddPatient(newPat);
          onSelectPatient(newPat.id);
        }}
      />

      <HealthReportModal
        isOpen={showReport}
        onClose={() => setShowReport(false)}
        patient={patient}
        lang={lang}
      />
    </div>
  );
}
