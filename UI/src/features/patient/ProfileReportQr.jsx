import { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import Card from '../../components/Card.jsx';
import ReportQrCode from '../../components/ReportQrCode.jsx';
import { request } from '../../api/easycare.js';

export default function ProfileReportQr({ patientId, onGenerateReport, onShareReport }) {
  const [base, setBase] = useState(import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lanOrigin, setLanOrigin] = useState('');
  useEffect(() => {
    let active = true;
    request('/shared-reports/access-address').then(data => {
      if (!active || !data.origin) return;
      setLanOrigin(data.origin);
      if (!import.meta.env.VITE_PUBLIC_APP_URL && /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(window.location.origin)) {
        setBase(data.origin);
      }
    }).catch(() => { /* The website address can still be entered manually. */ });
    return () => { active = false; };
  }, []);
  const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(base);

  async function generate() {
    setError('');
    let origin;
    try {
      const parsed = new URL(base);
      if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error();
      origin = parsed.origin;
    } catch {
      setError('Enter a valid HTTP or HTTPS web address.');
      return;
    }
    setBusy(true);
    setUrl('');
    try {
      const report = await onGenerateReport(patientId);
      if (!report) throw new Error('Could not generate the report.');
      const share = await onShareReport(patientId, report.reportId);
      if (!share) throw new Error('Could not create the report link.');
      const link = new URL(share);
      const token = link.searchParams.get('share');
      if (!token) throw new Error('The share link did not contain a token.');
      const qrUrl = origin === lanOrigin
        ? origin + '/api/shared-reports/view/' + encodeURIComponent(token)
        : origin + '/?share=' + encodeURIComponent(token);
      setUrl(qrUrl);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <Card>
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-[#5B2A86]">
        <QrCode className="w-5 h-5" /><h3 className="text-lg font-bold">Doctor report QR</h3>
      </div>
      <p className="text-sm text-[#6B5F7A]">Create a 60-minute link to a current snapshot of verified health records. Share only with your doctor.</p>
      <label className="block text-sm font-semibold">Report access address
        <input type="url" value={base} onChange={e => { setBase(e.target.value); setUrl(''); }}
          className="mt-1 block w-full rounded-xl border border-[#DED3E8] px-3 py-2 font-normal" />
      </label>
      {local ? <p className="text-sm text-amber-800">This address works only on this computer. Enter a reachable website address for Google Lens.</p>
        : <p className="text-sm text-[#6B5F7A]">{base === lanOrigin
          ? 'Public / LAN address ready for phone QR scanning.'
          : 'Use the public EasyCare website address for phone scanning.'}</p>}
      <button type="button" disabled={busy} onClick={generate}
        className="rounded-full bg-[#5B2A86] px-4 py-2 text-white font-bold disabled:opacity-60">
        {busy ? 'Creating report…' : 'Generate report QR'}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {url && <div className="flex flex-col items-start gap-2">
        <ReportQrCode value={url} />
        <a href={url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[#5B2A86] underline">
          Open shared report (with Save &amp; Print)
        </a>
      </div>}
    </div>
  </Card>;
}
