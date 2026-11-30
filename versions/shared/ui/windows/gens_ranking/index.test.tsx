import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

// The sprite art is fetched in the browser; here each frame names its file.
vi.mock('@/controllers/interface/components/mu_sprite', async importOriginal => ({
  ...(await importOriginal<object>()),
  MuSpriteFrame: ({ file }: { file: string }) => <i data-file={file} />,
}));

import { renderToStaticMarkup } from 'react-dom/server';
await import('@versions/shared/skills/skillVisuals');
const { MuWindows } = await import('@/controllers/interface');
const { Gens } = await import('@/modules/social/gens');
const { GENS_WINDOW, GensRankingWindow, gensTitle, markCrop, toggleGensWindow } = await import('.');

const titles = Array.from({ length: 14 }, (_, i) => `T${i + 1}`).join('#');

describe('the Gens window (NewUIGensRanking.cpp)', () => {
  it('names the title from GlobalText 3104 split on #, the last when out of range', () => {
    expect(gensTitle(1, () => titles)).toBe('T1');
    expect(gensTitle(14, () => titles)).toBe('T14');
    expect(gensTitle(0, () => titles)).toBe('T14');
  });

  it('crops the mark sheet five to a row, the 14th title first (GetImageIndex)', () => {
    expect(markCrop(14)).toEqual({ x: 0, y: 0 });
    expect(markCrop(9)).toEqual({ x: 0, y: 69 });
    expect(markCrop(1)).toEqual({ x: 150, y: 138 });
  });

  it('stays shut for a player outside both gens', () => {
    Gens.apply({ faction: 0, rankingPosition: 0, rank: 0, contribution: 0, nextContribution: 0 });
    MuWindows.setOpen(GENS_WINDOW, false);
    expect(toggleGensWindow()).toBe(false);
    expect(MuWindows.isOpen(GENS_WINDOW)).toBe(false);
  });

  it('shows the place and the contribution of a member', () => {
    Gens.apply({ faction: 1, rankingPosition: 7, rank: 12, contribution: 1234, nextContribution: 0 });
    MuWindows.setOpen(GENS_WINDOW, true);
    const html = renderToStaticMarkup(<GensRankingWindow />);
    expect(html).toContain('1234');
    expect(html).toContain('Gens_mark_D_new');
    MuWindows.setOpen(GENS_WINDOW, false);
  });
});
