import { useEffect, useState } from 'react';
import {
  CalendarClock,
  Check,
  ChevronRight,
  Dumbbell,
  ExternalLink,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import Modal from '../../components/Modal.jsx';
import { getTodayISO } from '../../utils/helpers.js';

const DEMO_YOGA_GROUPS = [
  {
    id: 'grp-morning',
    name: 'Morning Chair Yoga Circle',
    schedule: 'Mon, Wed, Fri • 7:30 AM (30 min)',
    mode: 'Hospital Hall & Online',
  },
  {
    id: 'grp-pranayama',
    name: 'Gentle Pranayama & BP Calm',
    schedule: 'Tue, Thu, Sat • 8:00 AM (25 min)',
    mode: 'Online Live Group',
  },
  {
    id: 'grp-walk',
    name: 'Senior Wellness Walkers',
    schedule: 'Every Sunday • 6:45 AM',
    mode: 'Hospital Garden Track',
  },
];

const DEMO_INSTRUCTORS = [
  {
    id: 'inst-meera',
    name: 'Meera Nair',
    specialty: 'Senior Chair Yoga & Pranayama',
    timing: 'Available 7:00 AM – 11:00 AM',
    phone: '+91 98100 55441',
  },
  {
    id: 'inst-arjun',
    name: 'Arjun Verma',
    specialty: 'Diabetes & Joint-Friendly Yoga',
    timing: 'Available 4:30 PM – 7:00 PM',
    phone: '+91 98100 55442',
  },
];

const WELLNESS_TIPS = [
  {
    title: 'Take short walks after meals.',
    body: 'It helps digestion and keeps you active.',
  },
  {
    title: 'Sip water regularly through the day.',
    body: 'Keeping a glass nearby makes hydration easy.',
  },
  {
    title: 'Keep a steady bedtime routine.',
    body: 'Resting at the same hour supports daily energy.',
  },
  {
    title: 'Sit comfortably when taking medicines.',
    body: 'A full glass of water helps tablets go down gently.',
  },
];

// Cheat: Picks 4 condition-matched gentle YouTube exercise routines based on the patient's real medicalHistory.
function getExercisesForHistory(medicalHistory = '') {
  const h = String(medicalHistory).toLowerCase();

  if (h.includes('diabetes') || h.includes('sugar') || h.includes('hypertension') || h.includes('bp')) {
    return {
      focusLabel: 'Diabetes & Blood Pressure',
      videos: [
        {
          id: 'ex-walk',
          title: 'Gentle Indoor Walk',
          subtitle: 'Light after-meal sugar support',
          duration: '10:00',
          tag: 'Sugar',
          bg: 'from-[#1E3A8A] via-[#2563EB] to-[#60A5FA]',
          image: '/welcome-bg.jpg',
          query: '10 minute gentle walking for seniors diabetes',
        },
        {
          id: 'ex-bp-yoga',
          title: 'Chair Yoga for BP',
          subtitle: 'Calm seated stretches',
          duration: '10:00',
          tag: 'BP Care',
          bg: 'from-[#4C1D95] via-[#6D28D9] to-[#A78BFA]',
          image: '/avatar-ramesh.jpg',
          query: '10 minute chair yoga to lower blood pressure seniors',
        },
        {
          id: 'ex-diabetes-chair',
          title: 'Diabetes Chair Exercise',
          subtitle: 'Henry Ford Health series',
          duration: '12:00',
          tag: 'Seated',
          bg: 'from-[#065F46] via-[#0E7C52] to-[#34D399]',
          image: '/caregiver-hero.jpg',
          query: 'Henry Ford Health diabetes chair exercises',
        },
        {
          id: 'ex-breath',
          title: 'Calm Breathing',
          subtitle: 'Gentle seated pranayama',
          duration: '08:00',
          tag: 'Breathing',
          bg: 'from-[#9A3412] via-[#D97706] to-[#FBBF24]',
          image: '/avatar-meena.jpg',
          query: 'gentle breathing pranayama for seniors blood pressure',
        },
      ],
    };
  }

  if (h.includes('knee') || h.includes('arthritis') || h.includes('thyroid') || h.includes('joint')) {
    return {
      focusLabel: 'Knee Comfort & Mobility',
      videos: [
        {
          id: 'ex-knee',
          title: 'Chair Yoga for Knees',
          subtitle: 'Zero floor work, joint friendly',
          duration: '15:00',
          tag: 'Knee Care',
          bg: 'from-[#065F46] via-[#0E7C52] to-[#34D399]',
          image: '/avatar-meena.jpg',
          query: '20 minute chair yoga for knee pain seniors',
        },
        {
          id: 'ex-arthritis',
          title: 'Arthritis Joint Mobility',
          subtitle: 'Yogalates with Rashmi',
          duration: '12:00',
          tag: 'Joints',
          bg: 'from-[#4C1D95] via-[#6D28D9] to-[#A78BFA]',
          image: '/welcome-bg.jpg',
          query: 'Yogalates with Rashmi chair yoga senior citizens arthritis',
        },
        {
          id: 'ex-thyroid',
          title: 'Gentle Neck & Stretch',
          subtitle: 'Light seated warm-up',
          duration: '10:00',
          tag: 'Thyroid',
          bg: 'from-[#1E3A8A] via-[#2563EB] to-[#60A5FA]',
          image: '/caregiver-hero.jpg',
          query: 'gentle neck and chair stretches for seniors thyroid',
        },
        {
          id: 'ex-calm',
          title: 'Evening Breathing',
          subtitle: 'Relax stiff muscles gently',
          duration: '08:00',
          tag: 'Breathing',
          bg: 'from-[#9A3412] via-[#D97706] to-[#FBBF24]',
          image: '/avatar-ramesh.jpg',
          query: 'gentle seated pranayama breathing for seniors',
        },
      ],
    };
  }

  return {
    focusLabel: 'Gentle Senior Mobility',
    videos: [
      {
        id: 'ex-gen-1',
        title: 'Easy Seated Warm-Up',
        subtitle: 'Morning stiffness relief',
        duration: '10:00',
        tag: 'Mobility',
        bg: 'from-[#4C1D95] via-[#6D28D9] to-[#A78BFA]',
        image: '/welcome-bg.jpg',
        query: 'gentle seated warm up exercises for seniors',
      },
      {
        id: 'ex-gen-2',
        title: 'Indoor Gentle Walk',
        subtitle: 'Low-impact daily steps',
        duration: '10:00',
        tag: 'Walking',
        bg: 'from-[#065F46] via-[#0E7C52] to-[#34D399]',
        image: '/avatar-ramesh.jpg',
        query: '10 minute indoor walking workout for seniors',
      },
      {
        id: 'ex-gen-3',
        title: 'Chair Yoga Stretch',
        subtitle: 'Comfort & balance support',
        duration: '12:00',
        tag: 'Chair Yoga',
        bg: 'from-[#1E3A8A] via-[#2563EB] to-[#60A5FA]',
        image: '/avatar-meena.jpg',
        query: 'beginner chair yoga for seniors gentle',
      },
      {
        id: 'ex-gen-4',
        title: 'Calm Breathing',
        subtitle: 'Simple pranayama guide',
        duration: '08:00',
        tag: 'Breathing',
        bg: 'from-[#9A3412] via-[#D97706] to-[#FBBF24]',
        image: '/caregiver-hero.jpg',
        query: 'gentle breathing exercises for seniors',
      },
    ],
  };
}

// Cheat: Renders the "Your Exercise Time" 2x2 YouTube grid, hospital-integrated yoga community & instructor modals, and the Daily Health Tip card.
export default function MobileHealthGlance({
  patientId,
  medicalHistory = '',
  hospital = null,
  onViewTrends,
}) {
  const storageKey = `easycare_exercise_done_${patientId}_${getTodayISO()}`;
  const communityKey = `easycare_yoga_community_${patientId}`;
  const [doneIds, setDoneIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  });
  const [joinedGroups, setJoinedGroups] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(communityKey) || '{}')?.groups || [];
    } catch {
      return [];
    }
  });
  const [requestedInstructors, setRequestedInstructors] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(communityKey) || '{}')?.instructors || [];
    } catch {
      return [];
    }
  });
  const [activeModal, setActiveModal] = useState(null); // 'community' | 'instructor' | null
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(doneIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, doneIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        communityKey,
        JSON.stringify({ groups: joinedGroups, instructors: requestedInstructors })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [communityKey, joinedGroups, requestedInstructors]);

  const { focusLabel, videos } = getExercisesForHistory(medicalHistory);
  const tip = WELLNESS_TIPS[tipIndex];

  // Cheat: Toggles whether the patient completed a recommended exercise session today.
  function toggleDone(id) {
    setDoneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  // Cheat: Joins or leaves a yoga community group and persists the selection locally.
  function toggleGroup(id) {
    setJoinedGroups((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  }

  // Cheat: Marks a callback request sent to a yoga instructor.
  function requestInstructor(id) {
    setRequestedInstructors((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  return (
    <div className="space-y-3.5">
      {/* Your Exercise Time — 4 YouTube exercise cards, 2 in a row */}
      <section
        aria-labelledby="exercise-heading"
        className="bg-white rounded-[22px] border border-[#EFEAF4] shadow-[0_6px_20px_-14px_rgba(46,28,74,0.16)] p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="exercise-heading"
              className="text-[17px] font-extrabold text-[#1E172E] flex items-center gap-1.5"
            >
              <Dumbbell className="w-4 h-4 text-[#5B2A86]" />
              Your Exercise Time
            </h2>
            <p className="text-[11px] font-medium text-[#6E637E] mt-0.5">
              For <strong className="text-[#5B2A86]">{focusLabel}</strong> • {doneIds.length}/4 done today
            </p>
          </div>
          <button
            type="button"
            onClick={onViewTrends}
            className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#5B2A86] shrink-0 cursor-pointer"
          >
            <span>Trends</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 2x2 YouTube Video Card Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {videos.map((vid) => {
            const done = doneIds.includes(vid.id);
            const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(vid.query)}`;

            return (
              <div
                key={vid.id}
                className={`rounded-2xl border overflow-hidden flex flex-col transition ${
                  done ? 'border-[#9CD5B9] bg-[#F4FBF7]' : 'border-[#EAE2F2] bg-white'
                }`}
              >
                {/* Video Thumbnail + YouTube Play Overlay */}
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch ${vid.title} on YouTube`}
                  className="relative block h-24 overflow-hidden group"
                >
                  <img
                    src={vid.image}
                    alt={vid.title}
                    className="w-full h-full object-cover object-[center_20%] group-hover:scale-105 transition duration-300"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${vid.bg} opacity-55`} />
                  <div className="absolute inset-0 bg-black/15" />

                  {/* Category tag */}
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/90 text-[#1E172E] text-[9px] font-extrabold shadow-xs">
                    {vid.tag}
                  </span>

                  {/* Center YouTube play pill */}
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-11 h-8 rounded-xl bg-[#DC2626] group-hover:bg-[#B91C1C] text-white flex items-center justify-center shadow-md transition">
                      <Play className="w-4 h-4 fill-white ml-0.5" />
                    </span>
                  </span>

                  {/* Duration badge */}
                  <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[9px] font-bold">
                    {vid.duration}
                  </span>
                </a>

                {/* Card Footer */}
                <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <a
                      href={ytUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[12px] font-extrabold text-[#1E172E] hover:text-[#5B2A86] leading-snug line-clamp-1 flex items-center gap-1"
                    >
                      <span className="truncate">{vid.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 text-[#867999]" />
                    </a>
                    <p className="text-[10px] text-[#6E637E] leading-snug line-clamp-1 mt-0.5">
                      {vid.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleDone(vid.id)}
                    className={`w-full py-1.5 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1 transition cursor-pointer ${
                      done
                        ? 'bg-[#0E7C52] text-white'
                        : 'bg-[#F4EEFB] hover:bg-[#E7DBF6] text-[#5B2A86]'
                    }`}
                  >
                    <Check className="w-3 h-3" strokeWidth={2.8} />
                    <span>{done ? 'Done today' : 'Mark done'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[10px] text-[#6E637E] flex items-start gap-1.5 bg-[#FAF8FC] rounded-xl p-2 border border-[#EFEAF4]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0E7C52] shrink-0 mt-0.5" />
          <span>Stop if dizzy or in pain. Confirm new routines with your doctor.</span>
        </p>

        {/* Hospital-Linked Yoga Community & Instructor Connect */}
        <div className="rounded-2xl bg-gradient-to-br from-[#F6F0FC] to-[#ECF8F2] border border-[#E2D6F0] p-3 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#5B2A86] text-white flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-extrabold text-[#1E172E] leading-tight">
                {hospital ? `${hospital.name.split(',')[0]} Yoga Centers` : 'Senior Yoga Community'}
              </p>
              <p className="text-[11px] text-[#5B506B] leading-snug mt-0.5">
                {joinedGroups.length > 0
                  ? `${joinedGroups.length} community group${joinedGroups.length > 1 ? 's' : ''} joined`
                  : 'Join gentle group sessions or talk to a yoga instructor.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveModal('community')}
              className="py-2 px-2.5 rounded-xl bg-[#5B2A86] hover:bg-[#471E6B] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Join Community</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('instructor')}
              className="py-2 px-2.5 rounded-xl bg-white hover:bg-[#EBF7F1] border border-[#B2DEC8] text-[#0E7C52] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.98]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Yoga Instructor</span>
            </button>
          </div>
        </div>
      </section>

      {/* Join Yoga Community Modal */}
      <Modal
        isOpen={activeModal === 'community'}
        onClose={() => setActiveModal(null)}
        title="Partner Yoga Communities"
      >
        <p className="text-xs text-[#645973] bg-[#F5EEFB] rounded-xl p-2.5 mb-3">
          Demo schedule only • {hospital ? `Integrated with ${hospital.name}.` : 'Open community groups.'}
        </p>
        <div className="space-y-2.5">
          {DEMO_YOGA_GROUPS.map((grp) => {
            const joined = joinedGroups.includes(grp.id);
            return (
              <div
                key={grp.id}
                className="p-3.5 rounded-2xl border border-[#EAE2F2] bg-[#FCFBFD] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#1E172E]">{grp.name}</p>
                  <p className="text-xs text-[#6E637E] mt-0.5">{grp.schedule}</p>
                  <p className="text-[11px] font-semibold text-[#5B2A86] mt-0.5">{grp.mode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleGroup(grp.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition ${
                    joined
                      ? 'bg-[#0E7C52] text-white'
                      : 'bg-[#5B2A86] hover:bg-[#471E6B] text-white'
                  }`}
                >
                  {joined ? 'Joined ✓' : 'Join'}
                </button>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Connect Yoga Instructor Modal */}
      <Modal
        isOpen={activeModal === 'instructor'}
        onClose={() => setActiveModal(null)}
        title="Connect with Yoga Instructor"
      >
        <p className="text-xs text-[#645973] bg-[#EAF7F2] rounded-xl p-2.5 mb-3">
          Synthetic demo contacts • Always inform your instructor of any health conditions or allergies.
        </p>
        <div className="space-y-3">
          {DEMO_INSTRUCTORS.map((inst) => {
            const requested = requestedInstructors.includes(inst.id);
            return (
              <div
                key={inst.id}
                className="p-4 rounded-2xl border border-[#EAE2F2] bg-white space-y-2.5"
              >
                <div>
                  <p className="text-base font-extrabold text-[#1E172E]">{inst.name}</p>
                  <p className="text-xs font-semibold text-[#5B2A86]">{inst.specialty}</p>
                  <p className="text-[11px] text-[#6E637E] mt-0.5">{inst.timing}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${inst.phone}`}
                    className="py-2 rounded-xl bg-[#0E7C52] hover:bg-[#0A6441] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Now
                  </a>
                  <button
                    type="button"
                    onClick={() => requestInstructor(inst.id)}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      requested
                        ? 'bg-[#F2EBF9] border-[#CBB3E6] text-[#5B2A86]'
                        : 'bg-white border-[#D8CFE4] text-[#3B2E4D] hover:bg-[#F7F3FB]'
                    }`}
                  >
                    {requested ? 'Callback Requested' : 'Request Callback'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Daily Health Tip Card */}
      <button
        type="button"
        onClick={() => setTipIndex((i) => (i + 1) % WELLNESS_TIPS.length)}
        className="w-full bg-white rounded-[22px] border border-[#EFEAF4] shadow-[0_6px_20px_-14px_rgba(46,28,74,0.16)] p-3.5 flex items-center gap-3.5 text-left hover:border-[#D4C2EC] transition cursor-pointer"
        aria-label="Daily Health Tip. Tap for another tip."
      >
        <div className="w-12 h-12 rounded-full bg-[#EAF7F2] text-[#0E7C52] flex items-center justify-center shrink-0">
          <Sprout className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-extrabold text-[#5B2A86] leading-tight">
            Daily Health Tip
          </p>
          <p className="text-[13px] font-semibold text-[#1E172E] mt-0.5 leading-snug">
            {tip.title}
          </p>
          <p className="text-[12px] text-[#665C75] leading-snug">{tip.body}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-[#7A708A] shrink-0" />
      </button>
    </div>
  );
}
