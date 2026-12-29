import { useState } from 'react';
import {
  Bell,
  FileBarChart2,
  FileText,
  Globe,
  Home,
  LogOut,
  Phone,
  PhoneCall,
  Sparkles,
  Square,
  TrendingUp,
  UploadCloud,
  UserRound,
  Volume2,
} from 'lucide-react';
import BottomNav from '../../components/BottomNav.jsx';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import TrendChart from '../../components/TrendChart.jsx';
import DoseTimeline from '../../components/DoseTimeline.jsx';
import EmergencySideButtons from '../../components/EmergencySideButtons.jsx';
import DocumentUploadModal from '../shared/DocumentUploadModal.jsx';
import VerificationScreen from '../shared/VerificationScreen.jsx';
import ReportSummaryCard from '../shared/ReportSummaryCard.jsx';
import HealthReportModal from '../shared/HealthReportModal.jsx';
import FamilyVoiceReminder from '../shared/FamilyVoiceReminder.jsx';
import NotificationSettings from '../shared/NotificationSettings.jsx';
import PatientProfileView from './PatientProfileView.jsx';
import MobilePatientShell from './MobilePatientShell.jsx';
import { calculateAdherence, speakText, stopSpeaking } from '../../utils/helpers.js';
import { LANGUAGES, getText } from '../../data/translations.js';
import { api, post } from '../../api/easycare.js';

// Cheat: Elderly-first Patient Dashboard styled like the reference app with calm plum hero card, dose timeline, AI insights, and SOS.
export default function PatientDashboard({
  patient,
  lang,
  onLangChange,
  onSwitchRole,
  onDoseAction,
  onConfirmExtraction,
  onGenerateReport,
  onShareReport,
  onDoctorQuestions,
}) {
  const t = getText(lang);
  const [activeTab, setActiveTab] = useState('home');
  const [showUpload, setShowUpload] = useState(false);
  const [pendingExtraction, setPendingExtraction] = useState(null);
  const [showSOS, setShowSOS] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [familyCall, setFamilyCall] = useState(null);
  const [familyPhone, setFamilyPhone] = useState('');

  async function requestFamilyCall(phone = '') {
    setFamilyCall({ loading: true });
    try {
      const res = await post(api.patient(patient.id) + '/family-call', phone ? { familyPhone: phone.trim() } : {});
      if (res?.provider === 'BOLNA_AI') {
        setFamilyCall({
          message: `Bolna AI call queued to ${res.phone || 'your number'}! (Execution ID: ${res.executionId || 'queued'})`,
        });
      } else {
        setFamilyCall({ message: 'Call accepted. Check call logs for connection status.' });
      }
    } catch (error) {
      setFamilyCall({ error: error.message || 'Could not request the call.' });
    }
  }

  const adherence = calculateAdherence(patient.medicines);
  const firstName = patient.name.split(' ')[0];
  const nextDose = patient.medicines.find(
    (m) => m.status === 'pending' || m.status === 'snoozed'
  );
  const dateLabel = new Date()
    .toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })
    .toUpperCase();

  const navItems = [
    { id: 'home', label: t.overview, icon: Home },
    { id: 'reports', label: 'Insights', icon: Sparkles },
    { id: 'trends', label: t.trends, icon: TrendingUp },
    { id: 'profile', label: t.profile, icon: UserRound },
  ];

  // Cheat: Reads the patient's daily medicine schedule aloud in their selected language.
  function handleSpeakSchedule() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (patient.medicines.length === 0) {
      speakText('You have no medicines scheduled today.', lang);
      return;
    }
    const lines = patient.medicines.map(
      (m) => `${m.slot}: ${m.name} ${m.dosage} at ${m.time}, ${m.instruction}.`
    );
    const ok = speakText(`Good morning ${firstName}. Today's medicines: ${lines.join(' ')}`, lang);
    if (ok) {
      setSpeaking(true);
      setTimeout(() => setSpeaking(false), 16000);
    }
  }

  // Cheat: Saves verified extraction results and routes to the updated tab.
  async function handleExtractionConfirmed(verifiedData) {
    if (!await onConfirmExtraction(patient.id, verifiedData)) return;
    setPendingExtraction(null);
    setActiveTab(verifiedData.medicines?.length > 0 ? 'home' : 'reports');
  }

  return (
    <>
      {/* APPROVED PATIENT DASHBOARD (matches mockup on mobile and centered on desktop) */}
      <MobilePatientShell
        patient={patient}
        lang={lang}
        onLangChange={onLangChange}
        onSwitchRole={onSwitchRole}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        adherence={adherence}
        nextDose={nextDose}
        speaking={speaking}
        onSpeakSchedule={handleSpeakSchedule}
        onOpenUpload={() => setShowUpload(true)}
        onOpenReport={() => setShowReport(true)}
        onOpenSOS={() => setShowSOS(true)}
        onFamilyCall={() => requestFamilyCall()}
        onDoseAction={onDoseAction}
        onGenerateReport={onGenerateReport}
        onShareReport={onShareReport}
        onOpenNotifications={() => setShowNotifications(true)}
      />
      {showNotifications && <NotificationSettings patientId={patient.id} onClose={() => setShowNotifications(false)} />}
      <Modal isOpen={Boolean(familyCall)} onClose={() => { setFamilyCall(null); setFamilyPhone(''); }} title="Family emergency call">
        <div className="space-y-3">
          <p className="text-sm">Bolna AI places an instant voice call to your configured family/patient number.</p>
          {familyCall?.loading && <p role="status">Placing Bolna AI call…</p>}
          {familyCall?.message && <p role="status" className="text-emerald-700 font-semibold">{familyCall.message}</p>}
          {familyCall?.error && <p role="alert" className="text-red-700">{familyCall.error}</p>}
          {familyCall?.error?.includes('phone number') && <form className="space-y-2" onSubmit={e => {
            e.preventDefault();
            requestFamilyCall(familyPhone);
          }}>
            <label className="block text-sm font-bold">Family phone (international format)
              <input required type="tel" pattern="\+[1-9][0-9]{7,14}" placeholder="+919322154803" value={familyPhone}
                onChange={e => setFamilyPhone(e.target.value)} className="block w-full border rounded-xl px-3 py-2 mt-1" />
            </label>
            <button type="submit" className="bg-[#5B2A86] text-white rounded-full px-4 py-2 font-bold">Connect call</button>
          </form>}
        </div>
      </Modal>

      <FamilyVoiceReminder key={patient.id} patientId={patient.id} clip={patient.familyVoiceClip}
        medicines={patient.medicines} mode="patient" />
      {/* Keep legacy desktop shell hidden so nothing is lost if needed */}
      <div className="hidden">
      {/* Floating pill header matching EasyCare plum-and-cream theme */}
      <header className="sticky top-0 z-30 px-4 pt-3 pb-2 pointer-events-none">
        <div className="pointer-events-auto max-w-3xl mx-auto bg-white/85 backdrop-blur-lg border border-[#EAE0F3] shadow-[0_10px_28px_-14px_rgba(68,26,110,0.22)] rounded-full px-2.5 sm:px-3.5 py-2 flex items-center justify-between gap-2">
          {/* Patient pill badge */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="inline-flex items-center gap-2 pl-1 pr-3.5 py-1 rounded-full bg-[#5B2A86] hover:bg-[#4B2071] text-white shadow-sm cursor-pointer transition min-w-0"
          >
            {patient.avatar ? (
              <img
                src={patient.avatar}
                alt={patient.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white/40 shrink-0"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm shrink-0">
                {firstName[0]}
              </span>
            )}
            <span className="text-sm font-bold truncate">{firstName}</span>
          </button>

          {/* Clean right controls: language, bell, switch */}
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
              onClick={() => setActiveTab('reports')}
              aria-label="Insights"
              className="relative w-9 h-9 rounded-full bg-[#F8F5FC] hover:bg-[#EFE7FA] border border-[#E6DCF2] flex items-center justify-center text-[#4C2370] cursor-pointer transition"
            >
              <Bell className="w-4 h-4" />
              {patient.summaries.some((s) => s.urgent) && (
                <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#E04F33] ring-2 ring-white" />
              )}
            </button>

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

      <main className="max-w-3xl mx-auto px-4 pt-2 space-y-6">
        {activeTab === 'home' && (
          <>
            {/* Editorial greeting */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F1630] tracking-tight leading-tight">
                {t.goodMorning},{' '}
                <span className="text-[#6C339E]">{firstName}</span>
              </h1>
            </div>

            {/* Signature deep-plum hero card with 3D pillbox */}
            <section className="hero-plum rounded-[30px] p-5 sm:p-6 text-white shadow-[0_18px_40px_-14px_rgba(68,26,110,0.55)]">
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold tracking-wider text-purple-100">
                    TODAY • {dateLabel}
                  </span>
                  <p className="mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight leading-none">
                    {adherence.taken} of {adherence.total}
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base text-purple-100/95 font-medium">
                    {nextDose
                      ? `doses taken • next at ${nextDose.time}`
                      : 'All doses taken today!'}
                  </p>
                </div>

                {/* Soft 3D pillbox illustration */}
                <img
                  src="/pillbox-3d.jpg"
                  alt="Daily pill organizer"
                  className="w-24 h-24 sm:w-32 sm:h-32 object-contain rounded-2xl mix-blend-lighten shrink-0 -mt-1 -mr-1 select-none"
                />
              </div>

              {/* Progress bar */}
              <div className="relative z-10 mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{ width: `${adherence.percent}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-purple-100 shrink-0">
                  {adherence.taken} of {adherence.total} done
                </span>
              </div>

              {/* Inset crisp white Next Dose Action Card */}
              <div className="relative z-10 mt-4 bg-white rounded-[22px] p-3 sm:p-3.5 text-[#1F1630] shadow-lg flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/bottle-3d.jpg"
                    alt="Medicine icon"
                    className="w-11 h-11 rounded-xl object-contain bg-[#FBF8FE] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm sm:text-base truncate">
                      {nextDose ? `${nextDose.name} ${nextDose.dosage}` : 'All caught up today'}
                    </p>
                    <p className="text-xs text-[#7A6F8B] truncate">
                      {nextDose
                        ? `Due ${nextDose.time} • ${nextDose.instruction}`
                        : 'Great job staying on schedule'}
                    </p>
                  </div>
                </div>

                {nextDose ? (
                  <Button
                    size="sm"
                    className="!px-5 !py-2.5 shrink-0"
                    onClick={() => onDoseAction(patient.id, nextDose.id, 'taken')}
                  >
                    Mark taken
                  </Button>
                ) : (
                  <Badge tone="green">Completed ✓</Badge>
                )}
              </div>
            </section>

            {/* Quick elderly-first voice & upload strip */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleSpeakSchedule}
                className="bg-white/95 rounded-[24px] border border-[#EFE8F6] shadow-[0_8px_24px_-12px_rgba(72,38,108,0.16)] p-4 flex items-center gap-3 text-left hover:border-[#CFB8E8] transition cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    speaking ? 'bg-[#C82828] text-white' : 'bg-[#F2EAF9] text-[#5B2A86]'
                  }`}
                >
                  {speaking ? <Square className="w-5 h-5" /> : <Volume2 className="w-6 h-6" />}
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-sm sm:text-base text-[#1F1630] leading-tight">
                    {speaking ? t.stopAudio : 'Listen'}
                  </p>
                  <p className="text-xs text-[#7A6F8B] truncate">Voice schedule</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowUpload(true)}
                className="bg-white/95 rounded-[24px] border border-[#EFE8F6] shadow-[0_8px_24px_-12px_rgba(72,38,108,0.16)] p-4 flex items-center gap-3 text-left hover:border-[#CFB8E8] transition cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#E6F6EE] text-[#0E7C52] flex items-center justify-center shrink-0">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-sm sm:text-base text-[#1F1630] leading-tight">
                    {t.uploadShort}
                  </p>
                  <p className="text-xs text-[#7A6F8B] truncate">PDF / blurry scan</p>
                </div>
              </button>
            </div>

            {/* Today's Doses Vertical Timeline (matches reference screen 2) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xl font-extrabold text-[#1F1630]">{t.todaysMedicines}</h2>
                <button
                  type="button"
                  onClick={() => setShowReport(true)}
                  className="text-sm font-bold text-[#6C339E] cursor-pointer"
                >
                  Health report
                </button>
              </div>
              <DoseTimeline
                medicines={patient.medicines}
                lang={lang}
                alwaysExpandDue={true}
                onDoseAction={(medId, status) => onDoseAction(patient.id, medId, status)}
              />
            </section>

            {/* Worth a look preview */}
            {patient.summaries[0] && (
              <section className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xl font-extrabold text-[#1F1630]">Worth a look</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reports')}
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

        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1630]">
                Worth a <span className="text-[#6C339E]">look</span>
              </h1>
              <Button size="sm" onClick={() => setShowUpload(true)}>
                <UploadCloud className="w-4 h-4" />
                {t.uploadShort}
              </Button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFF6F2] border border-[#F2D5C9] text-sm text-[#6B3B28]">
              <strong>Safety:</strong> EasyCare never changes a dose or gives diagnoses. Ask your doctor before skipping or doubling any medicine.
            </div>

            {patient.summaries.length === 0 ? (
              <Card className="text-center py-8 text-[#6B5F7A]">
                <FileText className="w-10 h-10 mx-auto mb-2 text-[#B8A9C9]" />
                Upload and verify a report to see simple-language insights here.
              </Card>
            ) : (
              patient.summaries.map((sum) => (
                <ReportSummaryCard key={sum.id} summary={sum} patient={patient} lang={lang} />
              ))
            )}
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1630]">
                Health <span className="text-[#6C339E]">trends</span>
              </h1>
              <Button variant="pillOutline" size="sm" onClick={() => setShowReport(true)}>
                <FileBarChart2 className="w-4 h-4" />
                {t.generateReport}
              </Button>
            </div>
            <TrendChart labHistory={patient.labHistory} title="Your Verified Lab History" />
            <Card className="bg-[#F6F0FC] border-[#E4D5F3]">
              <p className="text-sm text-[#4C2370] font-medium">{t.hospitalNote}</p>
            </Card>
          </div>
        )}

        {activeTab === 'profile' && <PatientProfileView patient={patient}
          onGenerateReport={onGenerateReport} onShareReport={onShareReport} />}


      </main>

      <EmergencySideButtons
        primaryFamilyContact={patient.emergencyContacts.find((c) => c.phone !== '108') || patient.emergencyContacts[0]}
        onSOSClick={() => setShowSOS(true)}
      />

      <BottomNav items={navItems} activeTab={activeTab} onChange={setActiveTab} />
      </div>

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
          onConfirm={handleExtractionConfirmed}
        />
      )}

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

      <Modal isOpen={showSOS} onClose={() => setShowSOS(false)} title="SOS Emergency Calling">
        <p className="text-sm text-[#6B5F7A] mb-4">
          Tap any button below to call immediately.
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
    </>
  );
}
