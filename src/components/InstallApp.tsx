import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import './InstallApp.css';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches === true ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** Create once in App, then share the controller with every install entry point. */
export function useAppInstall() {
  const [installed, setInstalled] = useState(isStandalone);
  const [prompting, setPrompting] = useState(false);
  const pendingPrompt = useRef<InstallPrompt | null>(null);
  const installedRef = useRef(installed);
  const promptingRef = useRef(false);
  const lifecycle = useRef(0);

  useEffect(() => {
    const currentLifecycle = lifecycle.current + 1;
    lifecycle.current = currentLifecycle;
    const media = window.matchMedia?.('(display-mode: standalone)');
    const updateInstalled = (value: boolean) => {
      installedRef.current = value;
      if (value) pendingPrompt.current = null;
      setInstalled(value);
    };
    const updateDisplay = () => updateInstalled(isStandalone());
    const onInstalled = () => updateInstalled(true);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      if (!installedRef.current) pendingPrompt.current = event as InstallPrompt;
    };
    media?.addEventListener('change', updateDisplay);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => {
      media?.removeEventListener('change', updateDisplay);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      pendingPrompt.current = null;
      lifecycle.current = currentLifecycle + 1;
    };
  }, []);

  const requestInstall = useCallback(async (onGuidance: () => void): Promise<void> => {
    if (installedRef.current || promptingRef.current) return;
    const event = pendingPrompt.current;
    if (!event) { onGuidance(); return; }
    pendingPrompt.current = null;
    promptingRef.current = true;
    const currentLifecycle = lifecycle.current;
    setPrompting(true);
    try { await event.prompt(); await event.userChoice; }
    catch {
      if (currentLifecycle === lifecycle.current && !installedRef.current) onGuidance();
    }
    finally {
      if (currentLifecycle === lifecycle.current) {
        promptingRef.current = false;
        setPrompting(false);
      }
    }
  }, []);

  return { installed, prompting, requestInstall };
}

export function InstallGuidance({ onDismiss }: { onDismiss: () => void }) {
  const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  return <div className="install-guidance" role="region" aria-label="Add to Home Screen Instructions">
    <p>{isiOS ? <>Open your browser’s <strong>Share</strong> menu, choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</> : <>Open your browser’s menu and choose <strong>Install App</strong> or <strong>Add to Home Screen</strong>, if available.</>}</p>
    <button type="button" className="install-dismiss" aria-label="Dismiss Installation Instructions" onClick={onDismiss}><X size={18} aria-hidden="true" /></button>
  </div>;
}
