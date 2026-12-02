// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { startAppUpdateChecks } from './app-updates';

const oldBuild = 'a'.repeat(64), newBuild = 'b'.repeat(64);
const key = 'clearnightsky.app-updates.v1';
let stop: (() => void) | undefined;
const html = (build = oldBuild) => `<meta name="app-build" content="${build}">`;
const response = (body = html(), status = 200, type = 'text/html') => new Response(body, { status, headers: { 'Content-Type': type } });
const settle = async () => { await vi.advanceTimersByTimeAsync(1); };
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(1_000_000);
  sessionStorage.clear(); document.head.innerHTML = html(); document.body.innerHTML = '';
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => { stop?.(); stop = undefined; vi.restoreAllMocks(); vi.useRealTimers(); });

it('checks fresh HTML on startup and foreground but never reloads an unchanged build', async () => {
  const fetcher = vi.fn().mockImplementation(() => Promise.resolve(response())); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher, reload }); await settle();
  expect(fetcher.mock.calls[0][1]).toMatchObject({ cache: 'no-store', headers: { Accept: 'text/html' } });
  window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); await settle();
  document.dispatchEvent(new Event('visibilitychange')); await settle();
  expect(fetcher).toHaveBeenCalledTimes(3); expect(reload).not.toHaveBeenCalled();
});

it('reloads once for a new build and records its guard without changing preferences', async () => {
  localStorage.setItem('clearnightsky.preferences.v1', 'preserved');
  const fetcher = vi.fn().mockResolvedValue(response(html(newBuild))); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher, reload }); await settle();
  window.dispatchEvent(new Event('online')); await settle();
  expect(reload).toHaveBeenCalledTimes(1);
  expect(JSON.parse(sessionStorage.getItem(key)!)).toMatchObject({ from: oldBuild, to: newBuild });
  expect(localStorage.getItem('clearnightsky.preferences.v1')).toBe('preserved');
});

it('suppresses mixed-deployment reload loops and permits a bounded later retry', async () => {
  sessionStorage.setItem(key, JSON.stringify({ from: oldBuild, to: newBuild, at: Date.now() }));
  const fetcher = vi.fn().mockImplementation(() => Promise.resolve(response(html(newBuild)))); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher, reload }); await settle();
  expect(reload).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(600_000);
  expect(reload).toHaveBeenCalledTimes(1);
});

it('skips checks while hidden or offline and retries when online', async () => {
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
  const fetcher = vi.fn().mockResolvedValue(response(html(newBuild))); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher, reload }); await settle(); expect(fetcher).not.toHaveBeenCalled();
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
  window.dispatchEvent(new Event('online')); await settle(); expect(fetcher).not.toHaveBeenCalled();
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  document.dispatchEvent(new Event('visibilitychange')); await settle(); expect(reload).toHaveBeenCalledTimes(1);
});

it.each([
  ['missing', '<html>No metadata</html>', 200, 'text/html'],
  ['invalid', html('not-a-hash'), 200, 'text/html'],
  ['error', html(newBuild), 503, 'text/html'],
  ['wrong MIME', html(newBuild), 200, 'application/json'],
  ['oversized', html(newBuild) + ' '.repeat(100001), 200, 'text/html'],
] as const)('ignores %s responses and retries successfully later', async (_name, body, status, type) => {
  const fetcher = vi.fn().mockResolvedValueOnce(response(body, status, type)).mockResolvedValueOnce(response(html(newBuild))); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher, reload }); await settle(); expect(reload).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('online')); await settle(); expect(reload).toHaveBeenCalledTimes(1);
});

it('keeps the current app on a failed request and retries without a poisoned guard', async () => {
  const fetcher = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(response(html(newBuild))); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher, reload }); await settle();
  expect(reload).not.toHaveBeenCalled(); expect(sessionStorage.getItem(key)).toBeNull();
  window.dispatchEvent(new Event('online')); await settle(); expect(reload).toHaveBeenCalledTimes(1);
});

it.each(['input', 'textarea', 'select', 'div'])('defers reload while editing %s and resumes after focus leaves', async tag => {
  const editor = document.createElement(tag); if (tag === 'div') { editor.setAttribute('contenteditable', 'true'); editor.tabIndex = 0; }
  document.body.append(editor); editor.focus();
  const reload = vi.fn(); stop = startAppUpdateChecks({ fetcher: vi.fn().mockResolvedValue(response(html(newBuild))), reload });
  await settle(); expect(reload).not.toHaveBeenCalled();
  editor.blur(); await settle(); expect(reload).toHaveBeenCalledTimes(1);
});

it('coalesces in-flight checks and ignores the result after cleanup', async () => {
  let resolve!: (value: Response) => void;
  const fetcher = vi.fn().mockReturnValue(new Promise(done => { resolve = done; })); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher, reload });
  window.dispatchEvent(new Event('online')); document.dispatchEvent(new Event('visibilitychange'));
  expect(fetcher).toHaveBeenCalledTimes(1); stop();
  expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true);
  resolve(response(html(newBuild))); await settle();
  expect(reload).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(600_000); expect(fetcher).toHaveBeenCalledTimes(1);
});

it('does not navigate offline when a previously detected update was deferred during typing', async () => {
  const editor = document.createElement('input'); document.body.append(editor); editor.focus();
  const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher: vi.fn().mockImplementation(() => Promise.resolve(response(html(newBuild)))), reload });
  await settle();
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
  editor.blur(); await settle(); expect(reload).not.toHaveBeenCalled();
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  window.dispatchEvent(new Event('online')); await settle(); expect(reload).toHaveBeenCalledTimes(1);
});

it('does not reload when session storage cannot persist the loop guard', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Blocked'); });
  const reload = vi.fn(); stop = startAppUpdateChecks({ fetcher: vi.fn().mockResolvedValue(response(html(newBuild))), reload });
  await settle(); expect(reload).not.toHaveBeenCalled();
});

it('aborts a stalled check after ten seconds and allows a later retry', async () => {
  const fetcher = vi.fn().mockImplementationOnce((_url: string, options: RequestInit) => new Promise((_resolve, reject) => {
    options.signal!.addEventListener('abort', () => reject(new Error('Aborted')));
  })).mockResolvedValueOnce(response(html(newBuild)));
  const reload = vi.fn(); stop = startAppUpdateChecks({ fetcher, reload });
  await vi.advanceTimersByTimeAsync(10_000);
  expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true); expect(reload).not.toHaveBeenCalled();
  window.dispatchEvent(new Event('online')); await settle(); expect(reload).toHaveBeenCalledTimes(1);
});

it('recovers from corrupt guard data, while absent loaded metadata disables checks', async () => {
  sessionStorage.setItem(key, '{broken'); const reload = vi.fn();
  stop = startAppUpdateChecks({ fetcher: vi.fn().mockResolvedValue(response(html(newBuild))), reload });
  await settle(); expect(reload).toHaveBeenCalledTimes(1); stop();
  document.head.innerHTML = ''; const fetcher = vi.fn(); stop = startAppUpdateChecks({ fetcher, reload });
  await settle(); expect(fetcher).not.toHaveBeenCalled();
});
