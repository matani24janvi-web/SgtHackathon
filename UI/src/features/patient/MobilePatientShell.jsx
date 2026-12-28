import { useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  FileBarChart2,
  FileText,
  Globe,
  Home,
  LogOut,
  PhoneCall,
  Sparkles,
  Square,
  Sun,
  TrendingUp,
  UploadCloud,
  UserRound,
  Users,
  Volume2,
} from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Card from '../../components/Card.jsx';
import TrendChart from '../../components/TrendChart.jsx';
import ReportSummaryCard from '../shared/ReportSummaryCard.jsx';
import PatientProfileView from './PatientProfileView.jsx';
import MobileMedicineTimeline from './MobileMedicineTimeline.jsx';
import MobileHealthGlance from './MobileHealthGlance.jsx';
import DoctorAppointmentsCalendar from '../shared/DoctorAppointmentsCalendar.jsx';
import { LANGUAGES, getText } from '../../data/translations.js';

// Cheat: Renders the approved EasyCare Patient Dashboard mockup identically on mobile and neatly centered on desktop.
export default function MobilePatientShell({
  patient,
  lang,
  onLangChange,
  onSwitchRole,
  activeTab,
  setActiveTab,
  adherence,
  nextDose,
  speaking,
  onSpeakSchedule,
  onOpenUpload,
  onOpenReport,
  onOpenSOS,
  onFamilyCall,
  onDoseAction,
  onGenerateReport,
  onShareReport,
  onOpenNotifications,
}) {
  const t = getText(lang);
  const firstName = patient.name.split(' ')[0];
  const primaryFamily =
    patient.emergencyContacts.find((c) => c.phone !== '108') || patient.emergencyContacts[0];
  const dateLabel = new Date()
    .toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })
    .toUpperCase();

  const navItems = [
    { id: 'home', label: t.overview, icon: Home },
    { id: 'reports', label: 'Insights', icon: Sparkles },
    { id: 'trends', label: 'Health Trends', icon: TrendingUp },
    { id: 'profile', label: 'My Profile', icon: UserRound },
  ];

  return (
    <div className="min-h-screen bg-[#F5F2F8] flex justify-center">
      {/* Centered app surface matching exact mockup proportions on both mobile & laptop */}
      <div className="w-full max-w-[540px] min-h-screen bg-[#FAF8FC] text-[#1E172E] shadow-[0_0_50px_-20px_rgba(48,22,78,0.18)] flex flex-col relative overflow-x-hidden">
        {/* Compact header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EFE9F5]">
          <div className="px-4 py-3 flex items-center justify-between gap-2">
            {/* Avatar + Name + Morning subtitle */}
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
            >
              {patient.avatar ? (
                <img
                  src={patient.avatar}
                  alt={patient.name}
                  className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-[#EFE6F8] shrink-0"
                />
              ) : (
                <span className="w-10 h-10 rounded-full bg-[#F2EBF9] text-[#5B2A86] font-extrabold flex items-center justify-center shrink-0">
                  {firstName[0]}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[15px] font-extrabold text-[#1E172E] leading-tight truncate">
                  {firstName}
                </p>
                <p className="text-[12px] text-[#6E637E] flex items-center gap-1 leading-tight mt-0.5">
                  <span className="truncate">{t.goodMorning}</span>
                  <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                </p>
              </div>
            </button>

            {/* Language, Bell, Logout */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="inline-flex items-center gap-1 bg-white border border-[#E6DDF0] rounded-full px-2.5 py-1.5">
                <Globe className="w-3.5 h-3.5 text-[#5B2A86] shrink-0" />
                <select
                  value={lang}
                  onChange={(e) => onLangChange(e.target.value)}
                  aria-label="Select Language"
                  className="bg-transparent text-xs font-bold text-[#2E2242] focus:outline-none cursor-pointer"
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
                onClick={onOpenNotifications}
                aria-label="Notifications and Insights"
                className="relative w-9 h-9 rounded-full bg-white border border-[#E6DDF0] flex items-center justify-center text-[#3D2C55] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {patient.summaries.some((s) => s.urgent) && (
                  <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#DC2626] ring-2 ring-white" />
                )}
              </button>

              <button
                type="button"
                onClick={onSwitchRole}
                aria-label="Switch Dashboard or Logout"
                className="w-9 h-9 rounded-full bg-white border border-[#E6DDF0] flex items-center justify-center text-[#3D2C55] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main scrollable body */}
        <main className="px-4 pt-4 pb-40 space-y-5 flex-1" style={{ paddingBottom: 'calc(10rem + env(safe-area-inset-bottom, 0px))' }}>
          {activeTab === 'home' && (
            <>
              {/* 1. Personalized Greeting */}
              <div>
                <h1 className="text-[26px] font-extrabold text-[#1A1426] tracking-tight leading-tight">
                  {t.goodMorning},{' '}
                  <span className="text-[#5B2A86]">{firstName}</span>
                </h1>
                <p className="text-[14px] text-[#665C75] mt-0.5 leading-snug">
                  Let&apos;s stay on track with your health today.
                </p>
              </div>

              {/* 2. Deep Purple Medication Progress Hero */}
              <section className="rounded-[24px] bg-gradient-to-br from-[#613091] via-[#51247D] to-[#3B1760] p-4 text-white shadow-[0_14px_32px_-14px_rgba(68,26,110,0.55)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-bold tracking-wider text-purple-100">
                      <CalendarDays className="w-3 h-3" />
                      TODAY • {dateLabel}
                    </span>
                    <p className="mt-2.5 text-[28px] font-extrabold leading-tight tracking-tight">
                      {adherence.taken} of {adherence.total}{' '}
                      <span className="text-[19px] font-semibold text-purple-100">
                        doses taken
                      </span>
                    </p>
                    <p className="text-[13px] text-purple-100/95 mt-0.5">
                      {nextDose ? `Next at ${nextDose.time}` : 'All doses taken today'}
                    </p>
                  </div>

                  {/* Seamless blended 3D pillbox with radial edge fade */}
                  <img
                    src="/pillbox-3d.jpg"
                    alt="Daily pill organizer"
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain mix-blend-lighten shrink-0 -mt-1 -mr-1 select-none [mask-image:radial-gradient(ellipse_at_center,black_52%,transparent_98%)]"
                  />
                </div>

                {/* Progress bar */}
                <div className="mt-3 flex items-center gap-2.5">
                  <div className="h-2 flex-1 rounded-full bg-white/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-500"
                      style={{ width: `${adherence.percent}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-purple-100 shrink-0">
                    {adherence.taken} of {adherence.total} done
                  </span>
                </div>

                {/* Inset white next-dose action bar */}
                <div className="mt-3.5 bg-white rounded-2xl p-3 text-[#1E172E] flex items-center justify-between gap-2.5 shadow-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src="/bottle-3d.jpg"
                      alt="Medicine bottle"
                      className="w-10 h-10 rounded-xl object-contain bg-[#FAF7FC] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold truncate">
                        {nextDose ? `${nextDose.name} ${nextDose.dosage}` : 'All caught up'}
                      </p>
                      <p className="text-[12px] text-[#6E637E] truncate">
                        {nextDose
                          ? `Due ${nextDose.time} • ${nextDose.instruction}`
                          : 'Great job staying on schedule'}
                      </p>
                    </div>
                  </div>

                  {nextDose ? (
                    <button
                      type="button"
                      onClick={() => onDoseAction(patient.id, nextDose.id, 'taken')}
                      className="px-4 py-2 rounded-full bg-[#5B2A86] hover:bg-[#471E6B] text-white text-[13px] font-bold shrink-0 cursor-pointer transition active:scale-95"
                    >
                      Mark taken
                    </button>
                  ) : (
                    <Badge tone="green">Done</Badge>
                  )}
                </div>
              </section>

              {/* 3. Quick Action Cards (Listen & Upload Report) */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onSpeakSchedule}
                  className="bg-white rounded-2xl border border-[#ECE5F4] shadow-[0_4px_16px_-10px_rgba(46,28,74,0.14)] p-3 flex items-center justify-between gap-2 text-left cursor-pointer active:scale-[0.98] transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        speaking ? 'bg-[#C82828] text-white' : 'bg-[#F2EBF9] text-[#5B2A86]'
                      }`}
                    >
                      {speaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-5 h-5" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-extrabold text-[#1E172E] leading-tight truncate">
                        {speaking ? t.stopAudio : 'Listen'}
                      </p>
                      <p className="text-[11px] text-[#6E637E] truncate">Voice schedule</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7E7290] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="bg-white rounded-2xl border border-[#ECE5F4] shadow-[0_4px_16px_-10px_rgba(46,28,74,0.14)] p-3 flex items-center justify-between gap-2 text-left cursor-pointer active:scale-[0.98] transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#E6F6EE] text-[#0E7C52] flex items-center justify-center shrink-0">
                      <UploadCloud className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-extrabold text-[#1E172E] leading-tight truncate">
                        Upload Report
                      </p>
                      <p className="text-[11px] text-[#6E637E] truncate">PDF / blurry scan</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7E7290] shrink-0" />
                </button>
              </div>

              {/* 4. Today's Medicines Calendar + Timeline + Event Day Mode */}
              <MobileMedicineTimeline
                patientId={patient.id}
                medicines={patient.medicines}
                lang={lang}
                onSeeAll={onOpenReport}
                onDoseAction={(medId, status) => onDoseAction(patient.id, medId, status)}
              />

              {/* 5. Your Exercise Time (2x2 YouTube cards + Yoga Community) + 6. Daily Health Tip */}
              <MobileHealthGlance
                patientId={patient.id}
                medicalHistory={patient.medicalHistory}
                hospital={patient.hospital}
                onViewTrends={() => setActiveTab('trends')}
              />
            </>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-2xl font-extrabold text-[#1A1426]">Insights</h1>
                <Button size="sm" onClick={onOpenUpload}>
                  <UploadCloud className="w-4 h-4" />
                  {t.uploadShort}
                </Button>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF6F2] border border-[#F2D5C9] text-sm text-[#6B3B28]">
                <strong>Safety:</strong> EasyCare never diagnoses conditions or changes doses. Always ask your doctor.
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
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-2xl font-extrabold text-[#1A1426]">Health Trends</h1>
                <Button variant="pillOutline" size="sm" onClick={onOpenReport}>
                  <FileBarChart2 className="w-4 h-4" />
                  Report
                </Button>
              </div>
              <TrendChart labHistory={patient.labHistory} title="Your Verified Lab History" />
              <DoctorAppointmentsCalendar patient={patient} />
              <Card className="bg-[#F6F0FC] border-[#E4D5F3]">
                <p className="text-sm text-[#4C2370] font-medium">{t.hospitalNote}</p>
              </Card>
            </div>
          )}

          {activeTab === 'profile' && <PatientProfileView patient={patient}
            onGenerateReport={onGenerateReport} onShareReport={onShareReport} />}
        </main>

        {/* 7. Floating Emergency Pills + 8. Clean Fixed 4-Tab Bottom Navigation */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[540px] z-30 pointer-events-none">
          {/* Floating side-by-side Emergency buttons with clean spacing above nav */}
          <div className="px-4 pb-3 grid grid-cols-2 gap-3 pointer-events-auto">
            <button
              type="button"
              onClick={onFamilyCall}
              aria-label={`Family Emergency Call ${primaryFamily?.name || ''}`}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[#0E7C52] hover:bg-[#0A6441] text-white shadow-[0_10px_24px_-8px_rgba(14,124,82,0.6)] active:scale-[0.98] transition"
            >
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <span className="leading-tight min-w-0">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-emerald-100">
                  Family
                </span>
                <span className="block text-[13px] font-extrabold truncate">Emergency Call</span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSOS}
              aria-label="Urgent SOS Call"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-[0_10px_24px_-8px_rgba(220,38,38,0.6)] text-left active:scale-[0.98] transition cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4" />
              </span>
              <span className="leading-tight min-w-0">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-red-100">
                  Urgent
                </span>
                <span className="block text-[13px] font-extrabold truncate">SOS Call</span>
              </span>
            </button>
          </div>

          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto grid grid-cols-4 bg-white border-t border-[#EEE8F4] shadow-[0_-4px_16px_-10px_rgba(32,18,52,0.12)] pb-safe"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2.5 flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
                    active ? 'text-[#5B2A86] font-extrabold' : 'text-[#6E637E] font-medium'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className="text-[11px] leading-none truncate max-w-full px-1">
                    {item.label}
                  </span>
                  {active && (
                    <span className="absolute bottom-0.5 w-10 h-[3px] rounded-full bg-[#5B2A86]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
