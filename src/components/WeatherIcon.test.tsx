// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { WeatherIcon, getWeatherKind } from './WeatherIcon';
import type { WeatherKind } from './WeatherIcon';

afterEach(cleanup);

it.each([
  [0, 'clear'], [10, 'clear'], [10.01, 'mostly-clear'], [25, 'mostly-clear'],
  [25.01, 'partly-cloudy'], [50, 'partly-cloudy'], [50.01, 'mostly-cloudy'],
  [85, 'mostly-cloudy'], [85.01, 'overcast'], [100, 'overcast'],
  [null, 'unknown'], [-.01, 'unknown'], [100.01, 'unknown'], [NaN, 'unknown'],
  [Infinity, 'unknown'], [-Infinity, 'unknown'],
] as const)('maps cloud cover %s to %s without inferring precipitation', (cloudCover, expected) => {
  expect(getWeatherKind(cloudCover)).toBe(expected);
  const { container } = render(<WeatherIcon cloudCover={cloudCover} />);
  expect(container.querySelector('img')?.getAttribute('src')).toBe(`/icons/weather/${expected}.webp`);
});

it.each([
  ['clear', 'Clear'], ['mostly-clear', 'Mostly Clear'], ['partly-cloudy', 'Partly Cloudy'],
  ['mostly-cloudy', 'Mostly Cloudy'], ['overcast', 'Overcast'], ['rain', 'Rain'],
  ['snow', 'Snow'], ['thunderstorm', 'Thunderstorm'], ['fog', 'Fog'], ['unknown', 'Unknown'],
] satisfies [WeatherKind, string][])('renders the explicit %s asset with an accessible name when requested', (kind, label) => {
  render(<WeatherIcon kind={kind} cloudCover={100} decorative={false} size={36} />);
  const icon = screen.getByRole('img', { name: label });
  expect(icon.getAttribute('src')).toBe(`/icons/weather/${kind}.webp`);
  expect(icon.hasAttribute('aria-hidden')).toBe(false);
  expect(icon.getAttribute('width')).toBe('36');
  expect(icon.getAttribute('height')).toBe('36');
  expect(existsSync(`public/icons/weather/${kind}.webp`)).toBe(true);
});

it('hides decorative artwork from assistive technology and defaults absent data to unknown', () => {
  const { container } = render(<WeatherIcon />);
  const icon = container.querySelector('img')!;
  expect(icon.getAttribute('src')).toBe('/icons/weather/unknown.webp');
  expect(icon.getAttribute('alt')).toBe('');
  expect(icon.getAttribute('aria-hidden')).toBe('true');
  expect(screen.queryByRole('img')).toBeNull();
});
