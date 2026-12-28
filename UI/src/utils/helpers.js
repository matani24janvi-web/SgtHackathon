// Cheat: Speaks any text aloud in English, Hindi, or Marathi using browser SpeechSynthesis.
export function speakText(text, lang = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const langMap = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
  utterance.lang = langMap[lang] || 'en-IN';
  utterance.rate = 0.88;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
  return true;
}

// Cheat: Stops any ongoing voice read-aloud immediately.
export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// Cheat: Generates a short unique ID for newly added mock records.
export function makeId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// Cheat: Returns today's date in clean YYYY-MM-DD format.
export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

// Cheat: Calculates how many days of medicine stock remain based on doses per day.
export function getDaysRemaining(stockCount, dosesPerDay = 1) {
  if (!stockCount || dosesPerDay <= 0) return 0;
  return Math.floor(stockCount / dosesPerDay);
}

// Cheat: Counts how many doses a patient took today for adherence summary.
export function calculateAdherence(medicines = []) {
  if (medicines.length === 0) return { taken: 0, total: 0, percent: 0 };
  const taken = medicines.filter((m) => m.status === 'taken').length;
  return {
    taken,
    total: medicines.length,
    percent: Math.round((taken / medicines.length) * 100),
  };
}

// Cheat: Returns Tailwind badge styles for a lab or extraction confidence level.
export function getConfidenceBadge(confidence) {
  if (confidence === 'low' || (typeof confidence === 'number' && confidence < 0.7)) {
    return {
      label: 'Low Confidence — Check',
      color: 'bg-red-100 text-red-800 border-red-300',
    };
  }
  if (confidence === 'medium' || (typeof confidence === 'number' && confidence < 0.88)) {
    return {
      label: 'Medium — Please Verify',
      color: 'bg-amber-100 text-amber-800 border-amber-300',
    };
  }
  return {
    label: 'High Confidence',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  };
}
