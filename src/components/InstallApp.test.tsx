// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InstallApp } from './InstallApp';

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
function installEvent(prompt = vi.fn().mockResolvedValue(undefined), userChoice = Promise.resolve({ outcome: 'dismissed' })) {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt, userChoice });
  act(() => { window.dispatchEvent(event); });
  return event;
}

it('offers manual browser guidance and returns focus when dismissed', async () => {
  render(<InstallApp />); const user = userEvent.setup();
  const button = screen.getByRole('button', { name: 'Add to Home Screen' });
  await user.click(button);
  expect(screen.getByRole('region', { name: 'Add to Home Screen Instructions' }).textContent).toContain('if available');
  await user.click(screen.getByRole('button', { name: 'Dismiss Installation Instructions' }));
  expect(screen.queryByRole('region')).toBeNull(); expect(document.activeElement).toBe(button);
});

it.each(['iPhone', 'iPad desktop'])('provides Share guidance for %s browsers', async device => {
  if (device === 'iPhone') Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'iPhone' });
  else { Object.defineProperty(navigator, 'platform', { configurable: true, value: 'MacIntel' }); Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 5 }); }
  render(<InstallApp />); await userEvent.setup().click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  expect(screen.getByRole('region').textContent).toMatch(/Share.*Add to Home Screen.*Add/);
});

it.each(['media', 'iOS'])('hides the control when already standalone via %s', mode => {
  if (mode === 'media') media.matches = true;
  else Object.defineProperty(navigator, 'standalone', { configurable: true, value: true });
  render(<InstallApp />); expect(screen.queryByRole('button')).toBeNull();
});

it('responds to standalone media changes and installation events', () => {
  render(<InstallApp />);
  act(() => { media.matches = true; media.dispatchEvent(new Event('change')); });
  expect(screen.queryByRole('button')).toBeNull();
  act(() => { media.matches = false; media.dispatchEvent(new Event('change')); });
  expect(screen.getByRole('button', { name: 'Add to Home Screen' })).toBeTruthy();
  act(() => { window.dispatchEvent(new Event('appinstalled')); });
  expect(screen.queryByRole('button')).toBeNull();
});

it.each(['accepted', 'dismissed'])('consumes a native prompt once after %s without claiming installation', async outcome => {
  render(<InstallApp />); const user = userEvent.setup();
  let resolve!: (value: { outcome: string }) => void;
  const event = installEvent(undefined, new Promise(done => { resolve = done; }));
  expect(event.defaultPrevented).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  await act(async () => resolve({ outcome }));
  expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(false);
  await user.click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  expect(event.prompt).toHaveBeenCalledTimes(1); expect(screen.getByRole('region')).toBeTruthy();
  if (outcome === 'accepted') {
    act(() => { window.dispatchEvent(new Event('appinstalled')); });
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('region')).toBeNull();
  }
});

it('falls back to manual instructions when native prompting fails', async () => {
  render(<InstallApp />); const prompt = vi.fn().mockRejectedValue(new Error('Unavailable'));
  installEvent(prompt);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Add to Home Screen' }));
  await screen.findByRole('region');
  await waitFor(() => expect((screen.getByRole('button', { name: 'Add to Home Screen' }) as HTMLButtonElement).disabled).toBe(false));
  expect(prompt).toHaveBeenCalledTimes(1);
});

it('removes prompt listeners when unmounted', () => {
  const mounted = render(<InstallApp />); mounted.unmount();
  expect(installEvent().defaultPrevented).toBe(false);
});
