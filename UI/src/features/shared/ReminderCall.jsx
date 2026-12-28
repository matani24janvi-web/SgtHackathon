import { useState } from 'react';
import Card from '../../components/Card.jsx';
import { api, post } from '../../api/easycare.js';

// Cheat: A caregiver explicitly requests a Twilio voice call for a saved pending dose.
export default function ReminderCall({ patient }) {
  const pending = patient.medicines.filter(m => m.reminderId && ['pending', 'snoozed'].includes(m.status));
  const [selected, setSelected] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  async function call() {
    try {
      await post(api.patient(patient.id) + '/reminders/' + selected + '/voice-call', { recipientPhone: phone });
      setMessage('Call requested. Check Twilio call logs for the result.');
    } catch (e) { setMessage(e.message); }
  }
  return <Card className="space-y-3">
    <h3 className="font-bold">Phone reminder</h3>
    <p className="text-xs text-slate-600">Twilio calls may incur charges. Trial accounts require verified recipients.</p>
    <select className="w-full border rounded-lg p-2" value={selected} onChange={e => setSelected(e.target.value)}>
      <option value="">Choose a pending dose</option>
      {pending.map(m => <option key={m.reminderId} value={m.reminderId}>{m.name} · {m.time}</option>)}
    </select>
    <input className="w-full border rounded-lg p-2" placeholder="Recipient phone +91..." value={phone} onChange={e => setPhone(e.target.value)} />
    <button disabled={!selected || !phone} onClick={call} className="rounded-lg bg-purple-800 text-white px-4 py-2 disabled:opacity-50">Request call</button>
    {message && <p role="status" className="text-sm">{message}</p>}
  </Card>;
}
