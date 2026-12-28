import { ArrowRight, Building2, HeartHandshake, ShieldCheck, UserRound } from 'lucide-react';
import Header from '../../components/Header.jsx';
import Card from '../../components/Card.jsx';
import Badge from '../../components/Badge.jsx';
import Button from '../../components/Button.jsx';
import { getText } from '../../data/translations.js';

// Cheat: Lets the user pick between the two independent dashboards (Patient or Caregiver) in the soft lavender theme.
export default function ChooseDashboardPage({
  lang,
  onLangChange,
  onBack,
  onSelectPatient,
  onSelectCaregiver,
}) {
  const t = getText(lang);

  return (
    <div className="min-h-screen app-aura flex flex-col">
      <Header
        title={t.brand}
        subtitle="Medical Report Companion"
        lang={lang}
        onLangChange={onLangChange}
        onBack={onBack}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#1F1630] tracking-tight">
            Choose your <span className="text-[#5B2A86]">dashboard</span>
          </h2>
          <p className="mt-2.5 text-[#665976] text-base max-w-xl mx-auto">
            {t.chooseDashboardSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Patient Dashboard */}
          <Card className="flex flex-col hover:border-[#CBB3E6] transition">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F2EAF9] text-[#5B2A86] flex items-center justify-center">
                <UserRound className="w-8 h-8" />
              </div>
              <Badge tone="brand">
                <Building2 className="w-3.5 h-3.5" />
                {t.patientBadge}
              </Badge>
            </div>

            <h3 className="text-xl font-extrabold text-[#1F1630]">
              {t.patientCardTitle}
            </h3>
            <p className="mt-2 text-[#5F546E] text-sm sm:text-base leading-relaxed flex-1">
              {t.patientCardDesc}
            </p>

            <ul className="mt-4 space-y-2 text-sm text-[#3F3350] bg-[#FAF7FC] border border-[#EFE8F6] rounded-2xl p-3.5">
              <li>1. Hospital creates initial patient profile</li>
              <li>2. Patient logs in & uploads own reports</li>
              <li>3. Calm timeline, voice & simple summaries</li>
              <li>4. Hospital can deliver report to doctor</li>
            </ul>

            <Button size="lg" className="w-full mt-5" onClick={onSelectPatient}>
              <span>{t.continuePatient}</span>
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Card>

          {/* Caregiver Dashboard */}
          <Card className="flex flex-col hover:border-[#B6E0CC] transition">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E6F6EE] text-[#0E7C52] flex items-center justify-center">
                <HeartHandshake className="w-8 h-8" />
              </div>
              <Badge tone="green">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.caregiverBadge}
              </Badge>
            </div>

            <h3 className="text-xl font-extrabold text-[#1F1630]">
              {t.caregiverCardTitle}
            </h3>
            <p className="mt-2 text-[#5F546E] text-sm sm:text-base leading-relaxed flex-1">
              {t.caregiverCardDesc}
            </p>

            <ul className="mt-4 space-y-2 text-sm text-[#3F3350] bg-[#F4FBF7] border border-[#D9EFE4] rounded-2xl p-3.5">
              <li>1. Caregiver registers independently</li>
              <li>2. Creates patient profile & medical details</li>
              <li>3. Uploads, verifies & configures reminders</li>
              <li>4. Tracks adherence, refills & family alerts</li>
            </ul>

            <Button
              variant="success"
              size="lg"
              className="w-full mt-5"
              onClick={onSelectCaregiver}
            >
              <span>{t.continueCaregiver}</span>
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Card>
        </div>

        <p className="mt-8 text-center text-xs text-[#786C88] max-w-xl mx-auto">
          There is no separate hospital dashboard. Caregiver onboarding is completely independent of hospital setup.
        </p>
      </main>
    </div>
  );
}
