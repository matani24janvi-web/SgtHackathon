import { useEffect, useState } from 'react';
import Modal from '../../components/Modal.jsx';
import { api, put, request, post } from '../../api/easycare.js';

// Cheat: The bell loads preferences and missed doses, then saves channel changes to MySQL.
export default function NotificationSettings({ patientId, onClose, caregiver = false }) {
  const [prefs, setPrefs] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const path = api.patient(patientId) + '/notifications';
  useEffect(() => {
    let active = true;
    Promise.all([request(path + '/preferences'), request(path + '/missed-dose-alerts')])
      .then(([p, a]) => { if (active) { setPrefs(p); setAlerts(a); } })
      .catch(e => { if (active) setMessage(e.message); });
    return () => { active = false; };
  }, [path]);
  async function save(key, value) {
    try {
      const next = await put(path + '/preferences', { ...prefs, [key]: value });
      setPrefs(next);
      setMessage('Preferences saved.');
    } catch (e) { setMessage(e.message); }
  }
  async function send(kind) {
    try {
      await post(path + '/' + kind + '/test', { recipientPhone: phone });
      setMessage('Test message requested. Check Twilio delivery logs.');
    } catch (e) { setMessage(e.message); }
  }
  return <Modal isOpen onClose={onClose} title="Notifications">
    <div className="space-y-4">
      <h3 className="font-bold">Delivery preferences</h3>
      {prefs && [['smsEnabled', 'SMS'], ['whatsappEnabled', 'WhatsApp'], ['telegramEnabled', 'Telegram']].map(([key, label]) =>
        <label key={key} className="flex items-center justify-between">
          {label}<input type="checkbox" checked={Boolean(prefs[key])} onChange={e => save(key, e.target.checked)} />
        </label>)}
      <p className="text-xs text-slate-600">Preferences are saved. Automatic external delivery requires a configured delivery worker.</p>
      <h3 className="font-bold">Missed doses</h3>
      {alerts.length ? alerts.map(a => <p key={a.reminderId} className="text-sm">{a.medicineName} · {String(a.scheduledAt)}</p>) : <p className="text-sm">No missed doses recorded.</p>}
      {caregiver && <div className="space-y-2">
        <label className="block text-sm font-bold">Verified Twilio test phone</label>
        <input className="w-full border rounded-lg p-2" placeholder="+91..." value={phone} onChange={e => setPhone(e.target.value)} />
        <div className="flex gap-3">
          {['sms', 'whatsapp'].map(kind => <button key={kind} disabled={!phone} onClick={() => send(kind)}
            className="rounded-lg bg-purple-800 text-white px-3 py-2 disabled:opacity-50">Test {kind}</button>)}
        </div>
      </div>}
      {message && <p role="status" className="text-sm">{message}</p>}
    </div>
  </Modal>;
}
