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
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import AvatarRing from '../../components/AvatarRing.jsx';
import DoseTimeline from '../../components/DoseTimeline.jsx';
import TrendChart from '../../components/TrendChart.jsx';
import Modal from '../../components/Modal.jsx';
import DocumentUploadModal from '../shared/DocumentUploadModal.jsx';
import VerificationScreen from '../shared/VerificationScreen.jsx';
import ReportSummaryCard from '../shared/ReportSummaryCard.jsx';
import HealthReportModal from '../shared/HealthReportModal.jsx';
import FamilyVoiceReminder from '../shared/FamilyVoiceReminder.jsx';
import DoctorAppointmentsCalendar from '../shared/DoctorAppointmentsCalendar.jsx';
import NotificationSettings from '../shared/NotificationSettings.jsx';
import ReminderCall from '../shared/ReminderCall.jsx';
import SupportCommunity from '../shared/SupportCommunity.jsx';
import InstallAppCard from '../shared/InstallAppCard.jsx';
import AddMedicineModal from './AddMedicineModal.jsx';
import ManagePatientModal from './ManagePatientModal.jsx';
import { calculateAdherence, getDaysRemaining } from '../../utils/helpers.js';
import { LANGUAGES, getText } from '../../data/translations.js';

// Cheat: Independent Caregiver Dashboard styled directly after the Behance reference with family avatar rings, plum hero card, refills, timeline, and AI insights.
export default function CaregiverDashboard({
  caregiverName,
  caregiverId,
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
  onGenerateReport,
  onShareReport,
  onDoctorQuestions,
  initialTab = 'home',
}) {
  const t = getText(lang);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showUpload, setShowUpload] = useState(false);
  const [pendingExtraction, setPendingExtraction] = useState(null);
  const [showAddMed, setShowAddMed] = useState(false);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [linkConsent, setLinkConsent] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const [newCaregiverName, setNewCaregiverName] = useState('');

  const patient = patients.find((p) => p.id === activePatientId) || patients[0];
  const caregiverFirst = (caregiverName || 'Caregiver').split(' ')[0];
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
    { id: 'medicines', label: t.doses, icon: Pill },
    { id: 'insights', label: t.reports, icon: Sparkles },
    { id: 'family', label: t.family, icon: Users },
  ];

  // Cheat: Links another family member with consent-based view-only permissions.
  async function handleLinkCaregiver(e) {
    e.preventDefault();
    if (!newCaregiverName.trim() || !linkConsent) return;
    const saved = await onAddCaregiverLink(patient.id, { caregiverId: newCaregiverName.trim() });
    if (!saved) return;
    setNewCaregiverName('');
    setLinkConsent(false);
  }

  return (
    <div className="min-h-screen bg-[#F5F2F8] flex justify-center">
      <div className="w-full max-w-[540px] min-h-screen bg-[#FAF8FC] text-[#1E172E] shadow-[0_0_50px_-20px_rgba(48,22,78,0.18)] flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EFE9F5]">
          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <button type="button" onClick={() => setActiveTab('family')} className="flex items-center gap-2.5 min-w-0 text-left">
              <span className="w-10 h-10 rounded-full bg-[#EDE3F7] text-[#5B2A86] font-extrabold flex items-center justify-center shrink-0">{caregiverFirst[0]}</span>
              <span className="min-w-0">
                <span className="block text-[15px] font-extrabold truncate">{caregiverName || 'Caregiver'}</span>
                <span className="block text-xs text-[#6E637E]">{t.caregiverWorkspace}</span>
              </span>
            </button>
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="inline-flex items-center gap-1 bg-white border border-[#E6DDF0] rounded-full px-2 py-1.5">
                <Globe className="w-3.5 h-3.5 text-[#5B2A86]" />
                <select value={lang} onChange={e => onLangChange(e.target.value)} aria-label="Select language" className="bg-transparent text-xs font-bold text-[#2E2242] max-w-[70px]">
                  {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              </div>
              <button type="button" onClick={() => setShowNotifications(true)} aria-label="Notifications" className="w-9 h-9 rounded-full bg-white border border-[#E6DDF0] flex items-center justify-center text-[#3D2C55]"><Bell className="w-4 h-4" /></button>
              <button type="button" onClick={onSwitchRole} aria-label="Switch dashboard" className="w-9 h-9 rounded-full bg-white border border-[#E6DDF0] flex items-center justify-center text-[#3D2C55]"><LogOut className="w-4 h-4" /></button>
            </div>
          </div>
        </header>
        <main className="px-4 pt-4 space-y-5 flex-1" style={{ paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))' }}>
          <section className="rounded-2xl border border-[#E8DDF1] bg-white p-4" aria-label="Family members">
            <h2 className="text-lg font-extrabold text-[#2E1749]">{t.family}</h2>
            <div className="mt-3 flex gap-4 overflow-x-auto pb-1">
              {patients.map(p => {
                const progress = calculateAdherence(p.medicines);
                const next = p.medicines.find(m => m.status === 'pending' || m.status === 'snoozed');
                const missed = p.medicines.some(m => m.status === 'missed' || m.status === 'skipped');
                const status = missed ? t.doseNeedsReview : next ? `${next.time}`
                  : progress.total ? `${progress.taken} ${t.taken}` : t.noDosesYet;
                return <button key={p.id} type="button" aria-pressed={p.id === patient.id}
                  onClick={() => onSelectPatient(p.id)}
                  className="w-[72px] shrink-0 flex flex-col items-center text-center gap-1 rounded-xl focus-visible:outline-2 focus-visible:outline-[#5B2A86]">
                  <AvatarRing src={p.avatar} name={p.name} percent={progress.percent} size={56} active={p.id === patient.id} />
                  <span className={'text-sm font-bold ' + (p.id === patient.id ? 'text-[#5B2A86]' : 'text-[#1E172E]')}>{p.name.split(' ')[0]}</span>
                  <span className="text-[11px] leading-tight text-[#6E637E]">{status}</span>
                </button>;
              })}
              <button type="button" onClick={() => setShowAddPatient(true)} aria-label="Add family patient profile"
                className="w-[64px] shrink-0 flex flex-col items-center gap-1 rounded-xl">
                <span className="w-14 h-14 rounded-full bg-[#F2EAF9] text-[#5B2A86] flex items-center justify-center"><Plus className="w-6 h-6" /></span>
                <span className="text-sm font-bold text-[#5B2A86]">{t.addShort}</span>
                <span className="text-[11px] text-[#6E637E]">{t.patientShort}</span>
              </button>
            </div>
          </section>
        {activeTab === 'home' && (
          <>
            <div>
              <h1 className="text-[26px] font-extrabold tracking-tight leading-tight">{t.goodMorning}, <span className="text-[#5B2A86]">{caregiverFirst}</span></h1>
              <p className="text-sm text-[#665C75] mt-1">{t.familyOverviewSub}</p>
            </div>
            <section className="rounded-[24px] bg-gradient-to-br from-[#613091] via-[#51247D] to-[#3B1760] p-4 text-white shadow-[0_14px_32px_-14px_rgba(68,26,110,0.55)]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-bold tracking-wider">{t.todayLabel} • {dateLabel}</span>
                  <p className="mt-3 text-[28px] font-extrabold leading-tight">{totalTaken} / {totalDoses}</p>
                  <p className="text-sm text-purple-100">{t.familyDosesTaken}</p>
                </div>
                <img src="/pillbox-3d.jpg" alt="" className="w-20 h-20 object-contain shrink-0 [mask-image:radial-gradient(ellipse_at_center,black_52%,transparent_98%)]" />
              </div>
              <div className="mt-3 h-2 rounded-full bg-white/25 overflow-hidden"><div className="h-full rounded-full bg-white" style={{width: familyPct + '%'}} /></div>
              <div className="mt-4 bg-white text-[#1E172E] rounded-2xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#6E637E]">{nextFamilyDose ? t.nextDose : t.familySchedule}</p>
                  <p className="text-sm font-extrabold break-words">{nextFamilyDose ? nextFamilyDose.name : t.noPendingDoses}</p>
                  {nextFamilyDose && <p className="text-xs text-[#6E637E]">{nextFamilyDose.patientFirst} · {nextFamilyDose.time}</p>}
                </div>
                {nextFamilyDose && <button type="button" onClick={() => onDoseAction(nextFamilyDose.patientId, nextFamilyDose.id, 'taken')} className="rounded-full bg-[#5B2A86] px-3 py-2 text-xs font-bold text-white shrink-0">{t.markTaken}</button>}
              </div>
            </section>
            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold">{t.careActions}</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: t.recordVoice, icon: Sparkles, action: () => setActiveTab('medicines') },
                  { label: t.uploadShort, icon: UploadCloud, action: () => setShowUpload(true) },
                  { label: t.generateReport, icon: FileBarChart2, action: () => setShowReport(true) },
                  { label: t.emergencyContacts, icon: Phone, action: () => setShowSOS(true) }
                ].map(({label, icon: Icon, action}) => (
                  <button key={label} type="button" onClick={action} className="bg-white border border-[#E8DDF1] rounded-2xl p-3 text-left flex flex-col gap-2 min-h-[86px]">
                    <span className="w-8 h-8 rounded-xl bg-[#F1E8F9] text-[#5B2A86] flex items-center justify-center"><Icon className="w-4 h-4" /></span>
                    <span className="text-sm font-bold">{label}</span>
                  </button>
                ))}
              </div>
            </section>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">{t.familyPatients}</h2><button type="button" onClick={() => setShowAddPatient(true)} className="text-sm font-bold text-[#5B2A86]">{t.addPatient}</button></div>
              {patients.map(p => {
                const adherence = calculateAdherence(p.medicines);
                return <button key={p.id} type="button" onClick={() => onSelectPatient(p.id)} className={`w-full rounded-2xl border p-3 flex items-center gap-3 text-left ${p.id === patient.id ? 'border-[#BFA4DE] bg-[#F5EDFC]' : 'border-[#E8DDF1] bg-white'}`}>
                  <AvatarRing name={p.name} percent={adherence.percent} size={46} active={p.id === patient.id} />
                  <span className="flex-1 min-w-0"><span className="block font-extrabold text-sm truncate">{p.name}</span><span className="text-xs text-[#6E637E]">{adherence.taken} of {adherence.total} doses taken</span></span>
                  <ChevronDown className="w-4 h-4 -rotate-90 text-[#6E637E]" />
                </button>;
              })}
            </section>
            {patient.summaries[0] && <section className="space-y-2.5">
              <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">Latest insight</h2><button type="button" onClick={() => setActiveTab('insights')} className="text-sm font-bold text-[#5B2A86]">See all</button></div>
              <ReportSummaryCard summary={patient.summaries[0]} patient={patient} lang={lang} />
            </section>}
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
              key={patient.id}
              patientId={patient.id}
              clip={patient.familyVoiceClip}
              mode="caregiver"
              onSave={(clipDataUrl) => onSaveFamilyVoiceClip(patient.id, clipDataUrl)}
            />
            <ReminderCall key={'call-' + patient.id} patient={patient} />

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
          <div className="grid grid-cols-1 gap-4">
            <InstallAppCard lang={lang} />
            <SupportCommunity caregiverId={caregiverId} lang={lang} />
            <Card className="space-y-3">
              <h3 className="text-lg font-extrabold text-[#1F1630] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0E7C52]" />
                {t.linkedCaregivers}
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
              <form onSubmit={handleLinkCaregiver} className="space-y-2 pt-2">
                <input
                  value={newCaregiverName}
                  onChange={(e) => setNewCaregiverName(e.target.value)}
                  placeholder="Registered caregiver ID"
                  className="flex-1 px-3.5 py-2.5 rounded-full border border-[#DFD2EC] text-sm"
                />
                <label className="flex gap-2 text-xs"><input type="checkbox" checked={linkConsent}
                  onChange={e => setLinkConsent(e.target.checked)} /> Patient consents to view access</label>
                <Button type="submit" size="sm" disabled={!linkConsent}>
                  {t.linkCaregiver}
                </Button>
              </form>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-lg font-extrabold text-[#1F1630]">
                {t.doctorEmergencyContacts}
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
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[540px] z-30">
        <nav aria-label="Caregiver navigation" className="grid grid-cols-4 bg-white border-t border-[#EEE8F4] shadow-[0_-4px_16px_-10px_rgba(32,18,52,0.12)] pb-safe">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return <button key={item.id} type="button" aria-current={active ? 'page' : undefined} onClick={() => { setActiveTab(item.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`relative py-2.5 flex flex-col items-center justify-center gap-1 ${active ? 'text-[#5B2A86] font-extrabold' : 'text-[#6E637E] font-medium'}`}>
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
              <span className="text-[11px] leading-none">{item.label}</span>
              {active && <span className="absolute bottom-0.5 w-10 h-[3px] rounded-full bg-[#5B2A86]" />}
            </button>;
          })}
        </nav>
      </div>
      {showNotifications && <NotificationSettings patientId={patient.id} caregiver onClose={() => setShowNotifications(false)} />}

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
          onConfirm={async (verified) => {
            if (await onConfirmExtraction(patient.id, verified)) setPendingExtraction(null);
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
        onSave={onAddPatient}
      />

      <HealthReportModal
        key={patient.id}
        onGenerateReport={onGenerateReport}
        onShareReport={onShareReport}
        onDoctorQuestions={onDoctorQuestions}
        isOpen={showReport}
        onClose={() => setShowReport(false)}
        patient={patient}
        lang={lang}
      />
      </div>
    </div>
  );
}
