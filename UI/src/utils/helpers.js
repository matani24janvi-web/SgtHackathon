// Cheat: Speaks any text aloud in English, Hindi, or Marathi with selectable speed and completion callback.
export function speakText(text, lang = 'en', options = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  const { rate = 0.88, onEnd, onError, cancelPrevious = true } = options;
  if (cancelPrevious) window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const langMap = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
  const targetLang = langMap[lang] || 'en-IN';
  utterance.lang = targetLang;

  // Pick the closest installed voice (falls back cleanly if mr-IN isn't installed)
  const voices = window.speechSynthesis.getVoices?.() || [];
  const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
  if (exact || prefix) utterance.voice = exact || prefix;

  utterance.rate = rate;
  utterance.pitch = 1;
  if (onEnd) utterance.onend = onEnd;
  if (onError) utterance.onerror = onError;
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
