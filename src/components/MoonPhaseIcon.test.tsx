// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MoonPhaseIcon } from './MoonPhaseIcon';
import { moonLitPath, moonPhaseAt } from '../domain/moon-phase';

afterEach(cleanup);

it('keeps each textured moon connected to its own unique phase clip', () => {
  const { container } = render(<>{Array.from({ length: 7 }, (_, day) => <MoonPhaseIcon key={day} instant={Date.parse('2026-12-02T00:00:00Z') + day * 86400000} />)}</>);
  const ids = [...container.querySelectorAll('[id]')].map(node => node.id);
  expect(ids).toHaveLength(7); expect(new Set(ids).size).toBe(7);
  for (const svg of container.querySelectorAll('svg')) {
    const localIds = new Set([...svg.querySelectorAll('[id]')].map(node => node.id));
    for (const element of svg.querySelectorAll('[clip-path], [fill]')) {
      for (const attribute of ['clip-path', 'fill']) {
        const target = element.getAttribute(attribute)?.match(/^url\(#(.+)\)$/)?.[1];
        if (target) expect(localIds.has(target)).toBe(true);
      }
    }
  }
});

it.each([
  ['2024-04-08T18:21:00Z', 'New Moon'], ['2024-04-15T19:13:00Z', 'First Quarter'],
  ['2024-04-23T23:49:00Z', 'Full Moon'], ['2024-05-01T11:27:00Z', 'Last Quarter'],
])('clips the textured surface to the actual %s phase without mirroring the surface', (date, name) => {
  const instant = Date.parse(date), phase = moonPhaseAt(instant)!;
  render(<MoonPhaseIcon instant={instant} />);
  const svg = screen.getByRole('img', { name: new RegExp(`^${name},`) });
  const clip = svg.querySelector('clipPath path')!;
  expect(clip.getAttribute('d')).toBe(moonLitPath(phase.illumination));
  expect(clip.getAttribute('transform')).toBe(phase.waxing ? null : 'translate(24 0) scale(-1 1)');
  expect(svg.querySelector('.moon-surface')?.hasAttribute('transform')).toBe(false);
  expect(svg.querySelector('.moon-surface image')?.getAttribute('href')).toBe('/icons/moon-surface.webp');
});

it('keeps unknown phases explicit and does not show a fabricated lunar surface', () => {
  render(<MoonPhaseIcon instant={NaN} />);
  const svg = screen.getByRole('img', { name: 'Moon phase unavailable' });
  expect(svg.querySelector('.moon-surface')).toBeNull();
  expect(svg.querySelector('text')?.textContent).toBe('?');
  expect(svg.querySelector('[stroke-dasharray]')).toBeTruthy();
});
