import { describe, expect, it } from 'vitest';
import { guardMusicElement } from './musicGuard';
import type { Sounds } from './recipes';

/** An `<audio>` stand-in: listeners by event, and whether it was paused. */
function element() {
  const listeners = new Map<string, () => void>();
  return {
    paused: false,
    addEventListener(type: string, fn: () => void) {
      listeners.set(type, fn);
    },
    pause() {
      this.paused = true;
    },
    fire(type: string) {
      listeners.get(type)?.();
    },
  };
}

describe('guardMusicElement', () => {
  it('pauses a track that starts sounding when another one is wanted', () => {
    const el = element();
    let current: Sounds | null = 'Music/Devias' as Sounds;
    guardMusicElement(el, 'Music/Lorencia' as Sounds, () => current);
    // A replay queued by Babylon after the track was stopped: silenced.
    el.fire('playing');
    expect(el.paused).toBe(true);
    // The wanted track starting is left alone.
    el.paused = false;
    current = 'Music/Lorencia' as Sounds;
    el.fire('playing');
    expect(el.paused).toBe(false);
  });

  it('pauses a track starting while no music is wanted', () => {
    const el = element();
    guardMusicElement(el, 'Music/Lorencia' as Sounds, () => null);
    el.fire('playing');
    expect(el.paused).toBe(true);
  });
});
