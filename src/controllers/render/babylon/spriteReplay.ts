import { SpriteRenderer } from '@babylonjs/core/Sprites/spriteRenderer';
import type { ThinSprite } from '@babylonjs/core/Sprites/thinSprite';
import type { ThinTexture } from '@babylonjs/core/Materials/Textures/thinTexture';
import { devQuery } from '@/core/devSeams';

/**
 * A sprite pool drawn again in the same frame (the effect mask, after the
 * camera) draws the vertices the frame's first draw uploaded rather than
 * rebuilding and uploading the same bytes: they hold no camera state, and
 * every sprite mutator runs before the frame's first sprite pass.
 * Babylon's own `render` does the drawing; the replay only turns its three
 * build steps (animate, append vertices, upload) into no-ops.
 * Dev seam: `?maskReplay=0` keeps Babylon's own build.
 */

const REPLAY = devQuery('maskReplay') !== '0';

type Sprites = ThinSprite[];

/** What this frame's last build left in the renderer's buffer. */
type Upload = {
  frame: number;
  sprites: Sprites;
  length: number;
  texture: ThinTexture | null;
  cellWidth: number;
  cellHeight: number;
};

export type Renderer = {
  texture: ThinTexture | null;
  cellWidth: number;
  cellHeight: number;
  _scene: { getFrameId(): number } | null;
  _previousBuffer: unknown;
  _buffer: { update(data: Float32Array): void };
  _muUpload?: Upload | null;
  _muReplaying?: boolean;
  _muUploaded?: boolean;
  _muSpied?: unknown;
};

type RenderFn = (
  this: Renderer,
  sprites: Sprites,
  deltaTime: number,
  viewMatrix: unknown,
  projectionMatrix: unknown,
  customSpriteUpdate?: unknown
) => void;

/** True when a build of `sprites` now would write what the last one did. */
function replayable(r: Renderer, last: Upload | null | undefined, sprites: Sprites, frame: number): last is Upload {
  return (
    !!last &&
    last.frame === frame &&
    last.sprites === sprites &&
    last.length === sprites.length &&
    last.texture === r.texture &&
    last.cellWidth === r.cellWidth &&
    last.cellHeight === r.cellHeight
  );
}

/** A running animation steps again on every draw, so a second build would differ. */
function animating(sprites: Sprites): boolean {
  for (let i = 0; i < sprites.length; i++) {
    if (sprites[i]?.animationStarted) return true;
  }
  return false;
}

/** Once per buffer: tells whether the build uploaded, and drops the upload while replaying. */
function spyOnUpload(r: Renderer): void {
  const buffer = r._buffer;
  if (r._muSpied === buffer) return;
  r._muSpied = buffer;
  const real = buffer.update;
  buffer.update = function (this: unknown, data: Float32Array) {
    if (r._muReplaying) return;
    r._muUploaded = true;
    real.call(buffer, data);
  };
}

/** `SpriteRenderer.render` with the build skipped when this frame already made it. */
export function renderWithReplay(
  this: Renderer,
  original: RenderFn,
  sprites: Sprites,
  deltaTime: number,
  viewMatrix: unknown,
  projectionMatrix: unknown,
  customSpriteUpdate: unknown = null
): void {
  const scene = this._scene;
  // Velocity buffers and per-sprite callbacks depend on more than the sprites: Babylon builds those.
  if (!scene || this._previousBuffer || customSpriteUpdate) {
    this._muUpload = null;
    return original.call(this, sprites, deltaTime, viewMatrix, projectionMatrix, customSpriteUpdate);
  }

  const frame = scene.getFrameId();
  spyOnUpload(this);

  if (replayable(this, this._muUpload, sprites, frame)) {
    this._muReplaying = true;
    try {
      return original.call(this, sprites, deltaTime, viewMatrix, projectionMatrix, customSpriteUpdate);
    } finally {
      this._muReplaying = false;
    }
  }

  const reusable = !animating(sprites);
  this._muUploaded = false;
  original.call(this, sprites, deltaTime, viewMatrix, projectionMatrix, customSpriteUpdate);
  this._muUpload = reusable && this._muUploaded
    ? {
        frame,
        sprites,
        length: sprites.length,
        texture: this.texture,
        cellWidth: this.cellWidth,
        cellHeight: this.cellHeight,
      }
    : null;
}

let installed = false;

/** Idempotent; installed with the sprite decode, before any manager exists. */
export function installSpriteReplay(): void {
  if (installed || !REPLAY) return;
  installed = true;

  const proto = SpriteRenderer.prototype as unknown as RenderFn & {
    render: RenderFn;
    _appendSpriteVertex: (this: Renderer, ...args: unknown[]) => void;
    _animateSprite: (this: Renderer, ...args: unknown[]) => void;
  };
  const render = proto.render;
  const append = proto._appendSpriteVertex;
  const animate = proto._animateSprite;

  proto.render = function (this: Renderer, sprites, deltaTime, viewMatrix, projectionMatrix, customSpriteUpdate) {
    renderWithReplay.call(this, render, sprites, deltaTime, viewMatrix, projectionMatrix, customSpriteUpdate);
  };
  proto._appendSpriteVertex = function (this: Renderer, ...args) {
    if (!this._muReplaying) append.apply(this, args);
  };
  proto._animateSprite = function (this: Renderer, ...args) {
    if (!this._muReplaying) animate.apply(this, args);
  };
}
