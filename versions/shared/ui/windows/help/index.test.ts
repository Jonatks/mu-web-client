import { describe, expect, it } from 'vitest';
import { MuWindows } from '@/controllers/interface';
import { advanceHelp, helpLines, helpPage, HELP_WINDOW } from '.';

describe('the F1 help window (NewUIHelpWindow.cpp)', () => {
  it('puts the page title in bold blue between blank lines, then its white lines', () => {
    const lines = helpLines(0, id => `t${id}`);
    expect(lines[1]).toEqual({ text: 't120', color: 'blue', bold: true });
    expect(lines.slice(3, -1).map(l => l.text)).toEqual(Array.from({ length: 19 }, (_, i) => `t${121 + i}`));
    expect(helpLines(1, id => `t${id}`)[1].text).toBe('t140');
    expect(helpLines(1, id => `t${id}`).filter(l => !l.blank)).toHaveLength(17);
  });

  it('opens on the first page, turns to the second, then hides', () => {
    MuWindows.setOpen(HELP_WINDOW, false);
    advanceHelp();
    expect([MuWindows.isOpen(HELP_WINDOW), helpPage.get()]).toEqual([true, 0]);
    advanceHelp();
    expect([MuWindows.isOpen(HELP_WINDOW), helpPage.get()]).toEqual([true, 1]);
    advanceHelp();
    expect(MuWindows.isOpen(HELP_WINDOW)).toBe(false);
  });
});
