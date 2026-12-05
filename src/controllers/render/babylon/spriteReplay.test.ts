import { describe, expect, it } from 'vitest';
import type { ThinSprite } from '@babylonjs/core/Sprites/thinSprite';
import { renderWithReplay, type Renderer } from './spriteReplay';

/**
 * A fake `SpriteRenderer.render` that animates, appends and uploads like Babylon's:
 * the replay must run it once per frame for those three steps and let any other
 * draw through whole.
 */

type Rig = {
  renderer: Renderer;
  sprites: ThinSprite[];
  counts: { uploads: number; draws: number };
  setFrame: (frame: number) => void;
  draw: (custom?: unknown) => void;
};

function makeRig(): Rig {
  let frame = 1;
  const counts = { uploads: 0, draws: 0 };
  const sprites = [{ animationStarted: false }, { animationStarted: false }] as unknown as ThinSprite[];

  const renderer = {
    texture: { id: 'tex' },
    cellWidth: 64,
    cellHeight: 64,
    _scene: { getFrameId: () => frame },
    _previousBuffer: null,
    _buffer: {
      update() {
        counts.uploads++;
      },
    },
  } as unknown as Renderer;

  // Babylon's render: the build uploads, then it draws.
  const original = function (this: Renderer) {
    this._buffer.update(new Float32Array(0));
    counts.draws++;
  };

  return {
    renderer,
    sprites,
    counts,
    setFrame: (f) => {
      frame = f;
    },
    draw: (custom = null) => renderWithReplay.call(renderer, original, sprites, 16, {}, {}, custom),
  };
}

describe('renderWithReplay', () => {
  it('builds the first draw of a frame and replays the second', () => {
    const rig = makeRig();
    rig.draw();
    rig.draw();

    expect(rig.counts).toEqual({ uploads: 1, draws: 2 });
    expect(rig.renderer._muReplaying).toBe(false);
  });

  it('builds again on the next frame', () => {
    const rig = makeRig();
    rig.draw();
    rig.setFrame(2);
    rig.draw();

    expect(rig.counts.uploads).toBe(2);
  });

  it('does not replay while a sprite animation runs', () => {
    const rig = makeRig();
    (rig.sprites[1] as unknown as { animationStarted: boolean }).animationStarted = true;
    rig.draw();
    rig.draw();

    expect(rig.counts.uploads).toBe(2);
  });

  it('does not replay when the sprite list or its size changed', () => {
    const rig = makeRig();
    rig.draw();
    rig.sprites.push({ animationStarted: false } as unknown as ThinSprite);
    rig.draw();

    expect(rig.counts.uploads).toBe(2);
  });

  it('does not replay when the texture changed', () => {
    const rig = makeRig();
    rig.draw();
    rig.renderer.texture = { id: 'other' } as never;
    rig.draw();

    expect(rig.counts.uploads).toBe(2);
  });

  it('builds every draw with a per-sprite callback or a velocity buffer', () => {
    const rig = makeRig();
    rig.draw(() => undefined);
    rig.draw(() => undefined);
    expect(rig.counts.uploads).toBe(2);

    rig.renderer._previousBuffer = {};
    rig.draw();
    rig.draw();
    expect(rig.counts.uploads).toBe(4);
  });

  it('does not replay a draw that uploaded nothing', () => {
    const rig = makeRig();
    const empty = function () {
      rig.counts.draws++;
    };
    renderWithReplay.call(rig.renderer, empty, rig.sprites, 16, {}, {});
    rig.draw();

    expect(rig.counts.uploads).toBe(1);
  });
});
