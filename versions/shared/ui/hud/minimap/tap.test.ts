import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

await import('@versions/shared/skills/skillVisuals');
const { tileAtMapPoint } = await import('./shared');

describe('a tap on the open map (the Season 19 NaviMap walks there)', () => {
  const center = { x: 100, y: 120 };

  it('is the centre tile at the centre', () => {
    expect(tileAtMapPoint(0, 0, center, 256, -45)).toEqual({ x: 100, y: 120 });
  });

  it('runs U along tile Y and V along tile X when the art is not turned', () => {
    expect(tileAtMapPoint(10, 0, center, 256, 0)).toEqual({ x: 100, y: 130 });
    expect(tileAtMapPoint(0, 10, center, 512, 0)).toEqual({ x: 105, y: 120 });
  });

  it('undoes the turn of the art', () => {
    // Turned 90 degrees clockwise, the art's U axis points down the screen.
    expect(tileAtMapPoint(0, 10, center, 256, 90)).toEqual({ x: 100, y: 130 });
  });
});
