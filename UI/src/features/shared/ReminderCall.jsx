import { useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, Sparkles, Send, CheckCircle2, FileText } from 'lucide-react';
import Card from '../../components/Card.jsx';
import { api, post } from '../../api/easycare.js';

function buildPatientReportSummary(patient) {
  const parts = [];
  if (patient?.summaries?.length) {
    const latest = patient.summaries[0];
    if (latest?.overview || latest?.text) {
      parts.push(String(latest.overview || latest.text).slice(0, 260));
    }
  }
  if (patient?.labHistory?.length) {
    const labs = patient.labHistory.slice(0, 4).map((l) => {
      const name = l.testName || l.name || 'Lab';
      const val = l.value ?? l.latestValue ?? '';
      const unit = l.unit || '';
      return `${name}: ${val}${unit ? ' ' + unit : ''}`;
    });
    if (labs.length) parts.push('Recent labs: ' + labs.join(', '));
  }
  return parts.join('. ') || 'Routine health check-in and lab report review.';
}

function buildReminderList(patient) {
  const meds = patient?.medicines || [];
  const due = meds.filter((m) => ['pending', 'snoozed', 'due'].includes(String(m.status || '').toLowerCase()));
  const list = (due.length ? due : meds).slice(0, 4);
  return list.map((m) => `${m.name || 'Medicine'}${m.dosage ? ' ' + m.dosage : ''}${m.time ? ' at ' + m.time : ''}`);
}

export default function ReminderCall({ patient }) {
  const [mode, setMode] = useState('ai'); // 'ai' (Free In-App AI Call) | 'twilio' (Phone)
  const [customNote, setCustomNote] = useState('');

  // Free AI Voice Call state
  const [sessionId, setSessionId] = useState(null);
  const [callStatus, setCallStatus] = useState('IDLE'); // IDLE | ACTIVE | COMPLETED
  const [transcript, setTranscript] = useState([]);
  const [output, setOutput] = useState(null);
  const [speechInput, setSpeechInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Twilio / Bland / Bolna Phone Call state
  const pending = (patient?.medicines || []).filter((m) => m.reminderId && ['pending', 'snoozed'].includes(m.status));
  const [selectedReminder, setSelectedReminder] = useState('');
  const [phone, setPhone] = useState('+919322154803');
  const [blandKey, setBlandKey] = useState('');
  const [bolnaExecutionId, setBolnaExecutionId] = useState('');
  const [bolnaOutput, setBolnaOutput] = useState(null);
  const [twilioMsg, setTwilioMsg] = useState('');

  const recognitionRef = useRef(null);
  const activeSessionRef = useRef(null);
  const callStatusRef = useRef('IDLE');
  activeSessionRef.current = sessionId;
  callStatusRef.current = callStatus;

  const speechSupported = typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  function stopAudio() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    setIsSpeaking(false);
    setIsListening(false);
  }

  function speakText(text, onDone) {
    if (muted || typeof window === 'undefined' || !window.speechSynthesis) {
      if (onDone) onDone();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    utter.rate = 0.98;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => {
      setIsSpeaking(false);
      if (onDone) onDone();
    };
    utter.onerror = () => {
      setIsSpeaking(false);
      if (onDone) onDone();
    };
    window.speechSynthesis.speak(utter);
  }

  function startListening() {
    if (!speechSupported || callStatusRef.current !== 'ACTIVE') return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
    }
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setIsListening(true);
    rec.onresult = (event) => {
      const text = event.results?.[0]?.[0]?.transcript?.trim();
      setIsListening(false);
      if (text && activeSessionRef.current) {
        sendPatientTurn(text, activeSessionRef.current);
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setIsListening(false);
    }
  }

  async function startFreeAiCall() {
    setError('');
    setOutput(null);
    setTranscript([]);
    setBusy(true);
    try {
      const res = await post('/ai-voice/sessions', {
        patientId: patient?.id || null,
        patientName: patient?.name || 'Patient',
        reportSummary: buildPatientReportSummary(patient),
        reminders: buildReminderList(patient),
        message: customNote.trim() || null,
      });
      setSessionId(res.sessionId);
      activeSessionRef.current = res.sessionId;
      setCallStatus('ACTIVE');
      callStatusRef.current = 'ACTIVE';
      setTranscript(res.transcript || []);
      speakText(res.openingText, () => {
        if (callStatusRef.current === 'ACTIVE') startListening();
      });
    } catch (e) {
      setError(e.message || 'Could not start AI voice call.');
    } finally {
      setBusy(false);
    }
  }

  async function sendPatientTurn(text, overrideSessionId) {
    const sid = overrideSessionId || sessionId;
    const clean = (text || '').trim();
    if (!sid || !clean || busy) return;
    setError('');
    setSpeechInput('');
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
    }
    setBusy(true);
    try {
      const res = await post(`/ai-voice/sessions/${sid}/turn`, { speech: clean });
      setTranscript(res.transcript || []);
      if (res.ended) {
        setCallStatus('COMPLETED');
        callStatusRef.current = 'COMPLETED';
        setOutput(res.output || null);
        speakText(res.reply);
      } else {
        speakText(res.reply, () => {
          if (callStatusRef.current === 'ACTIVE') startListening();
        });
      }
    } catch (e) {
      setError(e.message || 'Failed to process response.');
    } finally {
      setBusy(false);
    }
  }

  async function endFreeAiCall() {
    if (!sessionId) return;
    stopAudio();
    setBusy(true);
    setError('');
    try {
      const res = await post(`/ai-voice/sessions/${sessionId}/end`, {});
      setCallStatus('COMPLETED');
      callStatusRef.current = 'COMPLETED';
      setTranscript(res.transcript || []);
      setOutput(res.output || null);
    } catch (e) {
      setError(e.message || 'Could not finalize call output.');
    } finally {
      setBusy(false);
    }
  }

  async function startTwilioCall() {
    setTwilioMsg('');
    try {
      await post(api.patient(patient.id) + '/reminders/' + selectedReminder + '/voice-call', { recipientPhone: phone });
      setTwilioMsg('Call requested. Check Twilio call logs for the result.');
    } catch (e) {
      setTwilioMsg(e.message);
    }
  }

  async function startBolnaCall() {
    setTwilioMsg('');
    setBolnaOutput(null);
    try {
      const res = await fetch('/api/ai-voice/bolna/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: patient?.id || null,
          patientName: patient?.name || 'Patient',
          reportSummary: buildPatientReportSummary(patient),
          reminders: buildReminderList(patient),
          message: customNote.trim() || null,
          phone: phone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Bolna AI call failed');
      setBolnaExecutionId(data.executionId || '');
      setTwilioMsg(`Phone call ringing ${data.phone || phone} via Bolna AI! (ID: ${data.executionId})`);
    } catch (e) {
      setTwilioMsg(e.message);
    }
  }

  async function fetchBolnaOutput() {
    if (!bolnaExecutionId) return;
    setTwilioMsg('');
    try {
      const res = await fetch(`/api/ai-voice/bolna/calls/${bolnaExecutionId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not fetch call output');
      setBolnaOutput(data);
    } catch (e) {
      setTwilioMsg(e.message);
    }
  }

  async function startBlandCall() {
    setTwilioMsg('');
    try {
      const res = await fetch('/api/ai-voice/bland/calls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(blandKey.trim() ? { 'X-Bland-Api-Key': blandKey.trim() } : {}),
        },
        body: JSON.stringify({
          patientId: patient?.id || null,
          patientName: patient?.name || 'Patient',
          reportSummary: buildPatientReportSummary(patient),
          reminders: buildReminderList(patient),
          message: customNote.trim() || null,
          phone: phone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Bland AI call failed');
      setTwilioMsg(`Phone call queued via Bland AI! Call ID: ${data.callId}`);
    } catch (e) {
      setTwilioMsg(e.message);
    }
  }

  return (
    <Card className="space-y-4 border border-[#EAE0F3]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-[#F3EBF9] text-[#5B2A86] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-[#2E1A47]">AI Voice Call &amp; Reminder</h3>
            <p className="text-xs text-slate-600">Shares report &amp; medicine reminders, listens to patient, generates call output</p>
          </div>
        </div>
        <div className="inline-flex rounded-full bg-[#F5F0FA] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`px-3 py-1 rounded-full transition ${mode === 'ai' ? 'bg-[#5B2A86] text-white' : 'text-[#5B2A86]'}`}
          >
            Free AI Call
          </button>
          <button
            type="button"
            onClick={() => setMode('twilio')}
            className={`px-3 py-1 rounded-full transition ${mode === 'twilio' ? 'bg-[#5B2A86] text-white' : 'text-[#5B2A86]'}`}
          >
            Twilio Phone
          </button>
        </div>
      </div>

      {mode === 'ai' ? (
        <div className="space-y-3">
          {callStatus === 'IDLE' && (
            <>
              <input
                className="w-full border border-[#E2D6EE] rounded-xl px-3 py-2 text-sm"
                placeholder="Optional custom note for the AI to mention (e.g. Ask about morning dizziness)"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
              />
              <button
                type="button"
                disabled={busy}
                onClick={startFreeAiCall}
                className="inline-flex items-center gap-2 rounded-full bg-[#5B2A86] hover:bg-[#4B2071] text-white px-5 py-2.5 text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                {busy ? 'Connecting AI Call...' : 'Start Free AI Voice Call'}
              </button>
            </>
          )}

          {callStatus === 'ACTIVE' && (
            <div className="rounded-2xl bg-[#FAF7FD] border border-[#E6D9F2] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#5B2A86]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live AI Call Active
                  {isSpeaking && <span className="text-xs font-normal text-slate-600">(AI speaking...)</span>}
                  {isListening && <span className="text-xs font-normal text-emerald-700">(Listening to mic...)</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !muted;
                      setMuted(next);
                      if (next && window.speechSynthesis) window.speechSynthesis.cancel();
                    }}
                    className="p-2 rounded-full bg-white border border-[#E2D6EE] text-[#5B2A86]"
                    title={muted ? 'Unmute AI voice' : 'Mute AI voice'}
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  {speechSupported && (
                    <button
                      type="button"
                      onClick={() => (isListening ? recognitionRef.current?.stop() : startListening())}
                      className={`p-2 rounded-full border ${isListening ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-[#5B2A86] border-[#E2D6EE]'}`}
                      title={isListening ? 'Stop listening' : 'Speak into microphone'}
                    >
                      {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={endFreeAiCall}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <PhoneOff className="w-3.5 h-3.5" />
                    End &amp; Get Output
                  </button>
                </div>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                {transcript.map((t, idx) => (
                  <div
                    key={idx}
                    className={`text-sm rounded-xl px-3 py-2 ${
                      t.speaker === 'assistant'
                        ? 'bg-white border border-[#EAE0F3] text-slate-800'
                        : 'bg-[#5B2A86] text-white ml-6'
                    }`}
                  >
                    <span className="text-[11px] uppercase tracking-wide opacity-70 block mb-0.5">
                      {t.speaker === 'assistant' ? 'EasyCare AI' : patient?.name || 'Patient'}
                    </span>
                    {t.text}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendPatientTurn(speechInput);
                }}
                className="flex gap-2"
              >
                <input
                  className="flex-1 border border-[#E2D6EE] bg-white rounded-full px-4 py-2 text-sm"
                  placeholder={speechSupported ? 'Speak into mic or type patient reply...' : 'Type patient reply...'}
                  value={speechInput}
                  onChange={(e) => setSpeechInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={busy || !speechInput.trim()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#5B2A86] text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </form>
            </div>
          )}

          {callStatus === 'COMPLETED' && output && (
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  AI Call Output
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  Reminder: {output.reminderStatus || 'DISCUSSED'}
                </span>
              </div>
              <p className="text-sm text-slate-800">{output.summary}</p>
              {Array.isArray(output.patientNotes) && output.patientNotes.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-600 mb-1">What the patient shared</p>
                  <ul className="list-disc pl-5 text-sm text-slate-700 space-y-0.5">
                    {output.patientNotes.map((n, i) => <li key={i}>{n}</li>)}
                  </ul>
                </div>
              )}
              {Array.isArray(output.followUpActions) && output.followUpActions.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-600 mb-1">Follow-up actions</p>
                  <ul className="list-disc pl-5 text-sm text-slate-700 space-y-0.5">
                    {output.followUpActions.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
              )}
              <details className="text-xs text-slate-600">
                <summary className="cursor-pointer font-semibold inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> View full call transcript ({transcript.length} turns)
                </summary>
                <div className="mt-2 space-y-1.5 pl-2 border-l-2 border-emerald-200">
                  {transcript.map((t, idx) => (
                    <p key={idx}><strong>{t.speaker === 'assistant' ? 'AI' : 'Patient'}:</strong> {t.text}</p>
                  ))}
                </div>
              </details>
              <button
                type="button"
                onClick={() => { setCallStatus('IDLE'); setSessionId(null); setOutput(null); setTranscript([]); }}
                className="rounded-full bg-[#5B2A86] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Start Another AI Call
              </button>
            </div>
          )}

          {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            <strong>Option 1 (Bolna AI — Configured &amp; Ready):</strong> Places a real phone call with report &amp; reminders.
          </p>
          <input
            className="w-full border rounded-lg p-2 text-sm"
            placeholder="Recipient phone +91..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!phone}
              onClick={startBolnaCall}
              className="rounded-full bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              Call via Bolna AI
            </button>
            {bolnaExecutionId && (
              <button
                type="button"
                onClick={fetchBolnaOutput}
                className="rounded-full bg-[#5B2A86] text-white px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                Get Call Output
              </button>
            )}
          </div>
          {bolnaOutput && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm space-y-1">
              <p><strong>Status:</strong> {bolnaOutput.status}</p>
              {bolnaOutput.summary && <p><strong>Summary:</strong> {bolnaOutput.summary}</p>}
              {bolnaOutput.transcript && <p className="text-xs text-slate-700 whitespace-pre-wrap"><strong>Transcript:</strong> {bolnaOutput.transcript}</p>}
            </div>
          )}

          <hr className="border-[#EAE0F3]" />
          <p className="text-xs text-slate-600">
            <strong>Option 2 (Bland AI):</strong> Optional US/global alternative.
          </p>
          <input
            type="password"
            className="w-full border rounded-lg p-2 text-sm"
            placeholder="Bland AI API Key (optional if set in backend env)"
            value={blandKey}
            onChange={(e) => setBlandKey(e.target.value)}
          />
          <button
            type="button"
            disabled={!phone}
            onClick={startBlandCall}
            className="rounded-lg bg-slate-700 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            Call via Bland AI
          </button>

          <hr className="border-[#EAE0F3]" />
          <p className="text-xs text-slate-600">
            <strong>Option 2 (Twilio):</strong> Requires an active Twilio Voice number and verified recipient on trial accounts.
          </p>
          <select
            className="w-full border rounded-lg p-2 text-sm"
            value={selectedReminder}
            onChange={(e) => setSelectedReminder(e.target.value)}
          >
            <option value="">Choose a pending dose</option>
            {pending.map((m) => (
              <option key={m.reminderId} value={m.reminderId}>{m.name} · {m.time}</option>
            ))}
          </select>
          <button
            type="button"
            disabled={!selectedReminder || !phone}
            onClick={startTwilioCall}
            className="rounded-lg bg-purple-800 text-white px-4 py-2 text-sm disabled:opacity-50"
          >
            Request Twilio Call
          </button>
          {twilioMsg && <p role="status" className="text-sm">{twilioMsg}</p>}
        </div>
      )}
    </Card>
  );
}
