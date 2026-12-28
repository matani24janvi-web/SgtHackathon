import { useEffect, useRef, useState } from 'react';
import { Mic, Play, Square, Volume2 } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';

// Cheat: Converts a 12-hour medicine time into today's 24-hour hour/minute pair for the local alarm check.
function getReminderMinute(time) {
  const match = String(time || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  return `${String(hour).padStart(2, '0')}:${match[2]}`;
}

// Cheat: Keeps one short family recording shared by this patient in this browser's saved demo profile.
export default function FamilyVoiceReminder({ patientId, clip, medicines = [], mode, onSave }) {
  const [recording, setRecording] = useState(false);
  const [alarmsEnabled, setAlarmsEnabled] = useState(() => {
    try {
      return localStorage.getItem(`easycare_family_voice_enabled_${patientId}`) === 'true';
    } catch {
      return false;
    }
  });
  const [message, setMessage] = useState('');
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  // Cheat: Stops the microphone and any scheduled stop timer when this card leaves the screen.
  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    audioRef.current?.pause();
  }, []);

  // Cheat: Starts a browser microphone recording that the caregiver can save as the patient's reminder clip.
  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage('This browser does not support voice recording.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (blob.size > 2_000_000) {
          setMessage('That recording is too large. Please record a shorter reminder.');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          onSave(reader.result);
          setMessage('Family voice reminder saved on this device.');
        };
        reader.onerror = () => setMessage('Could not save that recording. Please try again.');
        reader.readAsDataURL(blob);
      };
      recorder.start();
      setRecording(true);
      setMessage('Recording… Keep it short, then press Save voice.');
      timerRef.current = setTimeout(() => stopRecording(), 20000);
    } catch {
      setMessage('Microphone access was not allowed. Allow it in the browser and try again.');
    }
  }

  // Cheat: Stops the current recording so its short audio clip can be saved into the patient profile.
  function stopRecording() {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    setRecording(false);
  }

  // Cheat: Plays the saved family recording now, which also unlocks audio for later alarms in this open app.
  function playClip() {
    if (!clip) return;
    audioRef.current?.pause();
    audioRef.current = new Audio(clip);
    audioRef.current.play()
      .then(() => setMessage('Playing the family voice reminder.'))
      .catch(() => setMessage('Tap Play voice again to allow audio in this browser.'));
  }

  // Cheat: Checks every few seconds for an unhandled medicine time and plays the clip once for that dose today.
  useEffect(() => {
    if (mode !== 'patient' || !alarmsEnabled || !clip) return undefined;
    function checkReminderTime() {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const currentMinute = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dueMedicine = medicines.find((medicine) =>
        ['pending', 'snoozed'].includes(String(medicine.status).toLowerCase())
        && getReminderMinute(medicine.time) === currentMinute
      );
      if (!dueMedicine) return;
      const alarmKey = `easycare_family_voice_played_${patientId}_${dueMedicine.id}_${today}`;
      if (localStorage.getItem(alarmKey)) return;
      playClip();
      localStorage.setItem(alarmKey, 'true');
    }
    checkReminderTime();
    const interval = setInterval(checkReminderTime, 5000);
    return () => clearInterval(interval);
  }, [alarmsEnabled, clip, medicines, mode, patientId]);

  // Cheat: Lets the patient enable or pause the family voice alarm and remembers that choice on this device.
  function toggleAlarms() {
    const nextValue = !alarmsEnabled;
    setAlarmsEnabled(nextValue);
    try {
      localStorage.setItem(`easycare_family_voice_enabled_${patientId}`, String(nextValue));
    } catch {
      setMessage('Could not save the alarm setting on this device.');
    }
    if (nextValue) playClip();
    else setMessage('Family voice alarms are paused.');
  }

  if (mode === 'caregiver') {
    return (
      <Card className="space-y-3 border border-[#E9DDF3]">
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 shrink-0 rounded-2xl bg-[#F2EAF9] text-[#5B2A86] flex items-center justify-center">
            <Mic className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-[#1F1630]">Family voice reminder</h3>
            <p className="text-xs text-[#6B5F7A]">Record a short message for the patient. It stays in this browser’s demo profile.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {recording ? (
            <Button size="sm" onClick={stopRecording}>
              <Square className="w-4 h-4" /> Save voice
            </Button>
          ) : (
            <Button size="sm" onClick={startRecording}>
              <Mic className="w-4 h-4" /> {clip ? 'Record again' : 'Record family voice'}
            </Button>
          )}
          {clip && (
            <button type="button" onClick={playClip} className="px-3 py-2 rounded-full border border-[#DFD2EC] text-sm font-bold text-[#5B2A86] flex items-center gap-1.5">
              <Play className="w-4 h-4" /> Preview
            </button>
          )}
        </div>
        {message && <p role="status" className="text-xs text-[#6B5F7A]">{message}</p>}
      </Card>
    );
  }

  return (
    <Card className="space-y-3 border border-[#E9DDF3]">
      <div className="flex items-start gap-3">
        <span className="w-11 h-11 shrink-0 rounded-2xl bg-[#F2EAF9] text-[#5B2A86] flex items-center justify-center">
          <Volume2 className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-extrabold text-[#1F1630]">Family voice alarm</h3>
          <p className="text-xs text-[#6B5F7A]">{clip ? 'Plays at medicine times while this dashboard is open.' : 'A caregiver can record your family reminder from their dashboard.'}</p>
        </div>
      </div>
      {clip && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={toggleAlarms}>
            {alarmsEnabled ? 'Pause alarms' : 'Turn on alarms'}
          </Button>
          <button type="button" onClick={playClip} className="px-3 py-2 rounded-full border border-[#DFD2EC] text-sm font-bold text-[#5B2A86] flex items-center gap-1.5">
            <Play className="w-4 h-4" /> Play voice now
          </button>
        </div>
      )}
      {message && <p role="status" className="text-xs text-[#6B5F7A]">{message}</p>}
      <p className="text-[11px] text-[#7A6F8B]">Keep EasyCare open and allow sound for scheduled alarms.</p>
    </Card>
  );
}
