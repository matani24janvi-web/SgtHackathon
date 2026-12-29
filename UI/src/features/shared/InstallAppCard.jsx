import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { canInstall, promptInstall, subscribeInstall } from '../../pwa.js';
import { getText } from '../../data/translations.js';

export default function InstallAppCard({ lang = 'en' }) {
  const t = getText(lang);
  const [available, setAvailable] = useState(canInstall);
  const [help, setHelp] = useState(false);
  const [installed, setInstalled] = useState(() => typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true));
  useEffect(() => subscribeInstall(() => {
    setAvailable(canInstall());
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true);
  }), []);
  if (installed) return null;
  return <section className="rounded-2xl bg-white border border-[#E8DDF1] p-4 space-y-2">
    <div className="flex items-center gap-2 text-[#5B2A86]"><Download className="w-5 h-5" /><h3 className="font-extrabold">{t.installTitle}</h3></div>
    <p className="text-sm text-[#6E637E]">{t.installDesc}</p>
    <button type="button" onClick={async () => {
      if (available) {
        try { await promptInstall(); } catch { setHelp(true); }
      } else setHelp(true);
    }} className="rounded-full bg-[#5B2A86] px-4 py-2 text-sm font-bold text-white">{available ? t.installBtn : t.installHowBtn}</button>
    {help && <p role="status" className="text-xs text-[#6E637E]">On iPhone or iPad, use Share → Add to Home Screen. On supported desktop browsers, use the install option in the address bar or browser menu. Installation requires HTTPS or localhost.</p>}
  </section>;
}
