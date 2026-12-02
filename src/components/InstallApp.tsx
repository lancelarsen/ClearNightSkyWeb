import { useEffect, useId, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import './InstallApp.css';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches === true ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function InstallApp() {
  const [installed, setInstalled] = useState(isStandalone);
  const [guidance, setGuidance] = useState(false);
  const [prompting, setPrompting] = useState(false);
  const pendingPrompt = useRef<InstallPrompt | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const guidanceId = useId();
  const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  useEffect(() => {
    const media = window.matchMedia?.('(display-mode: standalone)');
    const updateDisplay = () => setInstalled(isStandalone());
    const onInstalled = () => { pendingPrompt.current = null; setInstalled(true); setGuidance(false); };
    const onPrompt = (event: Event) => {
      event.preventDefault();
      pendingPrompt.current = event as InstallPrompt;
    };
    media?.addEventListener('change', updateDisplay);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => {
      media?.removeEventListener('change', updateDisplay);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      pendingPrompt.current = null;
    };
  }, []);

  async function install() {
    const event = pendingPrompt.current;
    if (!event) { setGuidance(open => !open); return; }
    pendingPrompt.current = null;
    setPrompting(true);
    setGuidance(false);
    try { await event.prompt(); await event.userChoice; }
    catch { setGuidance(true); }
    finally { setPrompting(false); }
  }

  if (installed) return null;
  return <div className="install-app">
    <button ref={buttonRef} type="button" className="install-action" onClick={install} disabled={prompting} aria-expanded={guidance} aria-controls={guidanceId}><Download size={15} aria-hidden="true" />Add to Home Screen</button>
    {guidance && <div id={guidanceId} className="install-guidance" role="region" aria-label="Add to Home Screen Instructions">
      <p>{isiOS ? <>Open your browser’s <strong>Share</strong> menu, choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</> : <>Open your browser’s menu and choose <strong>Install App</strong> or <strong>Add to Home Screen</strong>, if available.</>}</p>
      <button type="button" className="install-dismiss" aria-label="Dismiss Installation Instructions" onClick={() => { setGuidance(false); buttonRef.current?.focus(); }}><X size={18} aria-hidden="true" /></button>
    </div>}
  </div>;
}
