import type { Sounds } from './recipes';

/**
 * Keeps a stopped track silent. Babylon's streaming `Sound` re-plays its `<audio>` after the next
 * audio unlock when a `play()` promise is rejected, and a `pause()` right after `play()` (a warp,
 * a death, a character change) rejects it with an AbortError. Babylon then believes the track
 * stopped while it sounds, so nothing stops it again and the tracks pile up. Whenever the element
 * starts sounding and is not the track the mixer wants, it is paused at once.
 */
export function guardMusicElement(
  element: { addEventListener(type: 'playing', listener: () => void): void; pause(): void },
  key: Sounds,
  current: () => Sounds | null
): void {
  element.addEventListener('playing', () => {
    if (current() !== key) element.pause();
  });
}
