// Capture the browser's install prompt before the caregiver opens the Family tab.
let installPrompt = null;
const listeners = new Set();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    listeners.forEach(listener => listener());
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    listeners.forEach(listener => listener());
  });
}
export function subscribeInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function canInstall() { return Boolean(installPrompt); }
export async function promptInstall() {
  if (!installPrompt) return false;
  const prompt = installPrompt;
  installPrompt = null;
  listeners.forEach(listener => listener());
  await prompt.prompt();
  return true;
}
