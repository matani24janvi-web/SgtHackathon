let activeAudio = null;

// Cheat: Speaks any text aloud in English, Hindi, or Marathi with selectable speed and completion callback.
export function speakText(text, lang = 'en', options = {}) {
  if (typeof window === 'undefined') return false;
  const { rate = 0.88, onEnd, onError, cancelPrevious = true } = options;
  if (cancelPrevious) stopSpeaking();

  const langMap = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };
  const targetLang = langMap[lang] || 'en-IN';
  const voices = ('speechSynthesis' in window) ? (window.speechSynthesis.getVoices?.() || []) : [];
  const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
  const matchedVoice = exact || prefix;

  // If browser lacks a Hindi/Marathi voice (common on Windows), play audio from backend /api/tts.
  if ((lang === 'hi' || lang === 'mr') && !matchedVoice) {
    try {
      const audio = new Audio(`/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(String(text || '').slice(0, 200))}`);
      audio.playbackRate = Math.max(0.7, Math.min(1.3, rate + 0.1));
      activeAudio = audio;
      if (onEnd) audio.onended = () => { if (activeAudio === audio) activeAudio = null; onEnd(); };
      if (onError) audio.onerror = (e) => { if (activeAudio === audio) activeAudio = null; onError(e); };
      audio.play().catch((e) => { if (onError) onError(e); });
      return true;
    } catch {
      return false;
    }
  }

  if (!('speechSynthesis' in window)) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang;
  if (matchedVoice) utterance.voice = matchedVoice;
  utterance.rate = rate;
  utterance.pitch = 1;
  if (onEnd) utterance.onend = onEnd;
  if (onError) utterance.onerror = onError;
  window.speechSynthesis.speak(utterance);
  return true;
}

// Cheat: Stops any ongoing voice read-aloud immediately.
export function stopSpeaking() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      /* ignore */
    }
    activeAudio = null;
  }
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
