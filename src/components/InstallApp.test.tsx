// @vitest-environment jsdom
import { StrictMode, useRef, useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InstallGuidance, useAppInstall } from './InstallApp';

let media: EventTarget & { matches: boolean };
beforeEach(() => {
  media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal('matchMedia', vi.fn(() => media));
  Object.defineProperty(navigator, 'standalone', { configurable: true, value: false });
  Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Desktop Browser' });
  Object.defineProperty(navigator, 'platform', { configurable: true, value: 'Win32' });
  Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 0 });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// Both entry points deliberately share the one controller, as App does.
function InstallFixture({ onGuidance = () => {} }: { onGuidance?: () => void }) {
  const { installed, prompting, requestInstall } = useAppInstall();
  const [guidance, setGuidance] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  function request(button: HTMLButtonElement) {
    opener.current = button;
    void requestInstall(() => { onGuidance(); setGuidance(open => !open); });
  }
  if (installed) return null;
  return <>
    <button aria-label="Header Install" disabled={prompting} onClick={event => request(event.currentTarget)}>+</button>
    <button disabled={prompting} onClick={event => request(event.currentTarget)}>Add to Home Screen</button>
    {guidance && <InstallGuidance onDismiss={() => { setGuidance(false); opener.current?.focus(); }} />}
  </>;
}

type Choice = { outcome: 'accepted' | 'dismissed' };
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
function installEvent(prompt = vi.fn().mockResolvedValue(undefined), userChoice: Promise<Choice> = Promise.resolve({ outcome: 'dismissed' })) {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt, userChoice });
  act(() => { window.dispatchEvent(event); });
  return event;
}

it.each(['Header Install', 'Add to Home Screen'])('offers manual guidance from %s and lets its owner restore focus', async name => {
  render(<InstallFixture />); const user = userEvent.setup();
  const button = screen.getByRole('button', { name });
  await user.click(button);
  expect(screen.getByRole('region', { name: 'Add to Home Screen Instructions' }).textContent).toContain('if available');
  await user.click(screen.getByRole('button', { name: 'Dismiss Installation Instructions' }));
  expect(screen.queryByRole('region')).toBeNull();
  expect(document.activeElement).toBe(button);
});

it.each(['iPhone', 'iPad desktop'])('provides Share guidance for %s browsers', async device => {
  if (device === 'iPhone') Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'iPhone' });
  else {
    Object.defineProperty(navigator, 'platform', { configurable: true, value: 'MacIntel' });
    Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 5 });
  }
  render(<InstallFixture />);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  expect(screen.getByRole('region').textContent).toMatch(/Share.*Add to Home Screen.*Add/);
});

it.each(['media', 'iOS'])('hides both controls when already standalone via %s', mode => {
  if (mode === 'media') media.matches = true;
  else Object.defineProperty(navigator, 'standalone', { configurable: true, value: true });
  render(<InstallFixture />);
  expect(screen.queryByRole('button')).toBeNull();
});

it('responds to standalone media changes and hides both entry points and instructions after installation', async () => {
  render(<InstallFixture />);
  act(() => { media.matches = true; media.dispatchEvent(new Event('change')); });
  expect(screen.queryByRole('button')).toBeNull();
  act(() => { media.matches = false; media.dispatchEvent(new Event('change')); });
  expect(screen.getAllByRole('button')).toHaveLength(2);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Header Install' }));
  expect(screen.getByRole('region')).toBeTruthy();
  act(() => { window.dispatchEvent(new Event('appinstalled')); });
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.queryByRole('region')).toBeNull();
});

it.each(['accepted', 'dismissed'] as const)('consumes the shared native prompt once after %s without claiming installation', async outcome => {
  render(<InstallFixture />); const user = userEvent.setup();
  const choice = deferred<Choice>();
  const event = installEvent(undefined, choice.promise);
  expect(event.defaultPrevented).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Header Install' }));
  expect(screen.getAllByRole('button').every(button => (button as HTMLButtonElement).disabled)).toBe(true);
  await act(async () => { choice.resolve({ outcome }); });
  expect(screen.getAllByRole('button')).toHaveLength(2);
  expect(screen.getAllByRole('button').some(button => (button as HTMLButtonElement).disabled)).toBe(false);
  expect(screen.queryByRole('region')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  expect(event.prompt).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('region')).toBeTruthy();
  if (outcome === 'accepted') {
    act(() => { window.dispatchEvent(new Event('appinstalled')); });
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('region')).toBeNull();
  }
});

it('ignores same-turn clicks across both controls while a native prompt is pending', async () => {
  const onGuidance = vi.fn();
  render(<InstallFixture onGuidance={onGuidance} />);
  const choice = deferred<Choice>();
  const event = installEvent(undefined, choice.promise);
  const header = screen.getByRole('button', { name: 'Header Install' });
  const settings = screen.getByRole('button', { name: 'Add to Home Screen' });
  act(() => { header.click(); settings.click(); header.click(); });
  expect(event.prompt).toHaveBeenCalledTimes(1);
  expect(onGuidance).not.toHaveBeenCalled();
  expect(screen.queryByRole('region')).toBeNull();
  await act(async () => { choice.resolve({ outcome: 'dismissed' }); });
  expect(onGuidance).not.toHaveBeenCalled();
});

it.each(['prompt', 'choice'] as const)('falls back once when the native %s fails', async failure => {
  const onGuidance = vi.fn();
  render(<InstallFixture onGuidance={onGuidance} />);
  const choice = deferred<Choice>();
  const prompt = failure === 'prompt' ? vi.fn().mockRejectedValue(new Error('Unavailable')) : vi.fn().mockResolvedValue(undefined);
  installEvent(prompt, failure === 'choice' ? choice.promise : undefined);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  if (failure === 'choice') await act(async () => { choice.reject(new Error('Unavailable')); });
  await screen.findByRole('region');
  await waitFor(() => expect((screen.getByRole('button', { name: 'Add to Home Screen' }) as HTMLButtonElement).disabled).toBe(false));
  expect(onGuidance).toHaveBeenCalledTimes(1);
  expect(prompt).toHaveBeenCalledTimes(1);
});

it('does not reopen fallback instructions if installation completes while a prompt is pending', async () => {
  const onGuidance = vi.fn();
  render(<InstallFixture onGuidance={onGuidance} />);
  const choice = deferred<Choice>();
  installEvent(undefined, choice.promise);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Header Install' }));
  act(() => { window.dispatchEvent(new Event('appinstalled')); });
  await act(async () => { choice.reject(new Error('Prompt closed during installation')); });
  expect(onGuidance).not.toHaveBeenCalled();
  expect(screen.queryByRole('button')).toBeNull();
});

it('accepts a new browser offer after the earlier one was consumed', async () => {
  render(<InstallFixture />); const user = userEvent.setup();
  const first = installEvent();
  await user.click(screen.getByRole('button', { name: 'Header Install' }));
  const next = installEvent();
  await user.click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  expect(first.prompt).toHaveBeenCalledTimes(1);
  expect(next.prompt).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('region')).toBeNull();
});

it('uses one listener pair for both entry points and removes it on unmount', () => {
  const add = vi.spyOn(window, 'addEventListener');
  const remove = vi.spyOn(window, 'removeEventListener');
  const mounted = render(<InstallFixture />);
  expect(screen.getAllByRole('button')).toHaveLength(2);
  for (const name of ['beforeinstallprompt', 'appinstalled']) {
    const listeners = add.mock.calls.filter(([type]) => type === name);
    expect(listeners).toHaveLength(1);
  }
  mounted.unmount();
  for (const name of ['beforeinstallprompt', 'appinstalled']) {
    const listener = add.mock.calls.find(([type]) => type === name)![1];
    expect(remove).toHaveBeenCalledWith(name, listener);
  }
  expect(installEvent().defaultPrevented).toBe(false);
});

it('does not invoke a stale fallback callback after unmount', async () => {
  const onGuidance = vi.fn();
  const mounted = render(<InstallFixture onGuidance={onGuidance} />);
  const choice = deferred<Choice>();
  installEvent(undefined, choice.promise);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Header Install' }));
  mounted.unmount();
  await act(async () => { choice.reject(new Error('Closed')); });
  expect(onGuidance).not.toHaveBeenCalled();
  expect(installEvent().defaultPrevented).toBe(false);
});

it('retains one usable shared offer after StrictMode effect replay', async () => {
  render(<StrictMode><InstallFixture /></StrictMode>);
  const event = installEvent();
  await userEvent.setup().click(screen.getByRole('button', { name: 'Header Install' }));
  expect(event.defaultPrevented).toBe(true);
  expect(event.prompt).toHaveBeenCalledTimes(1);
});
