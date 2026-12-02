const GUARD_KEY = 'clearnightsky.app-updates.v1';
const RELOAD_COOLDOWN = 10 * 60_000;
const MAX_HTML_BYTES = 100_000;
const validBuild = (value: string | null): value is string => value !== null && /^[a-f0-9]{64}$/.test(value);

interface UpdateOptions {
  reload?: () => void;
  fetcher?: typeof fetch;
  pollIntervalMs?: number;
  now?: () => number;
}

/** Updates resumed home-screen pages without a service worker or changing device preferences. */
export function startAppUpdateChecks({ reload = () => window.location.reload(), fetcher = fetch,
  pollIntervalMs = 5 * 60_000, now = Date.now }: UpdateOptions = {}): () => void {
  const loadedBuild = document.querySelector<HTMLMetaElement>('meta[name="app-build"]')?.content ?? null;
  if (!validBuild(loadedBuild)) return () => {};
  let stopped = false, checking = false, reloading = false;
  let pendingBuild: string | null = null;
  let controller: AbortController | null = null;
  let blurTimer: ReturnType<typeof setTimeout> | undefined;

  const editing = () => {
    const active = document.activeElement;
    return active instanceof HTMLElement && (active.matches('input, textarea, select') || active.isContentEditable
      || !!active.closest('[contenteditable="true"], [contenteditable=""]'));
  };
  const maybeReload = () => {
    if (stopped || reloading || !pendingBuild || document.visibilityState !== 'visible' || !navigator.onLine || editing()) return;
    try {
      const raw = sessionStorage.getItem(GUARD_KEY);
      if (raw) {
        let previous: unknown;
        try { previous = JSON.parse(raw); } catch { previous = null; }
        if (previous && typeof previous === 'object' && 'at' in previous && typeof previous.at === 'number'
          && Number.isFinite(previous.at) && now() - previous.at < RELOAD_COOLDOWN && now() >= previous.at) return;
      }
      // Persist before navigation. A mixed deployment or cached navigation gets a bounded retry later.
      sessionStorage.setItem(GUARD_KEY, JSON.stringify({ from: loadedBuild, to: pendingBuild, at: now() }));
    } catch { return; } // No durable per-tab guard means no safe automatic navigation.
    reloading = true;
    reload();
  };
  const check = async () => {
    if (stopped || checking || reloading || document.visibilityState !== 'visible' || !navigator.onLine) return;
    checking = true;
    controller = new AbortController();
    const timeout = setTimeout(() => controller?.abort(), 10_000);
    try {
      const response = await fetcher(new URL('/', window.location.href).href, { cache: 'no-store', signal: controller.signal, headers: { Accept: 'text/html' } });
      if (!response.ok || !response.headers.get('Content-Type')?.includes('text/html') || !response.body) return;
      const reader = response.body.getReader(), decoder = new TextDecoder();
      let bytes = 0, html = '';
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        bytes += chunk.value.byteLength;
        if (bytes > MAX_HTML_BYTES) { await reader.cancel(); return; }
        html += decoder.decode(chunk.value, { stream: true });
      }
      html += decoder.decode();
      const next = new DOMParser().parseFromString(html, 'text/html').querySelector<HTMLMetaElement>('meta[name="app-build"]')?.content ?? null;
      if (stopped || controller.signal.aborted || !validBuild(next)) return;
      pendingBuild = next === loadedBuild ? null : next;
      maybeReload();
    } catch { /* Offline and transient failures keep the current app usable; later events retry. */ }
    finally { clearTimeout(timeout); checking = false; }
  };
  const resume = () => { void check(); };
  const pageshow = (event: PageTransitionEvent) => { if (event.persisted) resume(); };
  const focusout = () => { clearTimeout(blurTimer); blurTimer = setTimeout(maybeReload, 0); };
  document.addEventListener('visibilitychange', resume);
  document.addEventListener('focusout', focusout);
  window.addEventListener('pageshow', pageshow);
  window.addEventListener('online', resume);
  const interval = setInterval(resume, pollIntervalMs);
  resume();
  return () => {
    stopped = true; controller?.abort(); clearTimeout(blurTimer); clearInterval(interval);
    document.removeEventListener('visibilitychange', resume);
    document.removeEventListener('focusout', focusout);
    window.removeEventListener('pageshow', pageshow);
    window.removeEventListener('online', resume);
  };
}
