import './style.less';
import { observable, runInAction } from 'mobx';
import { observer } from 'mobx-react-lite';
import { globalText } from '@/controllers/assets/mu/globalTextFile';
import { MuWindows } from '@/controllers/interface';
import { useWindowStackEntry } from '@/controllers/interface/components/mu_window';
import { useEventBus } from '@/controllers/interface/hooks';
import { playUiSound } from '@/controllers/sound/sfx';
import { type TipLine } from '../../components/skill_tooltip';

/**
 * `CNewUIHelpWindow` (NewUIHelpWindow.cpp): F1's two pages of keys and commands, a tip-text box at the top left
 * (`RenderTipTextList(1, 1, ..., RT3_SORT_CENTER)`). F1 turns the page and hides it after the second (`UpdateKeyEvent`,
 * :62-87); the window menu's Help row does the same (`AutoUpdateIndex`, :244-249); Escape hides it.
 */
export const HELP_WINDOW = 'help';

/** `m_iIndex`: the page on show, back to 0 on opening (`OpenningProcess`, :234-237). */
export const helpPage = observable.box(0);

/** First and count of each page's lines (:103-157): the title in bold blue, then the white lines. */
const PAGES = [
  { title: 120, first: 121, count: 19 },
  { title: 140, first: 141, count: 16 },
] as const;

export function helpLines(page: number, text: (id: number) => string = globalText): TipLine[] {
  const { title, first, count } = PAGES[page] ?? PAGES[0];
  const blank: TipLine = { text: '', color: 'white', blank: true };
  return [
    blank,
    { text: text(title), color: 'blue', bold: true },
    blank,
    ...Array.from({ length: count }, (_, i): TipLine => ({ text: text(first + i), color: 'white' })),
    blank,
  ];
}

/** F1 or the menu's Help row: open on page 0, else the next page, hiding after the last. */
export function advanceHelp(): void {
  runInAction(() => {
    if (!MuWindows.isOpen(HELP_WINDOW)) {
      helpPage.set(0);
      MuWindows.setOpen(HELP_WINDOW, true);
      return;
    }
    const next = helpPage.get() + 1;
    if (next >= PAGES.length) MuWindows.setOpen(HELP_WINDOW, false);
    else helpPage.set(next);
  });
}

export const HelpWindow = observer(() => {
  const open = MuWindows.isOpen(HELP_WINDOW);
  useEventBus('keyPressed', key => {
    if (key !== 'F1') return;
    const wasOpen = MuWindows.isOpen(HELP_WINDOW);
    advanceHelp();
    if (wasOpen && !MuWindows.isOpen(HELP_WINDOW)) playUiSound('click');
  });
  useWindowStackEntry(HELP_WINDOW, open, () => {
    runInAction(() => MuWindows.setOpen(HELP_WINDOW, false));
    playUiSound('click');
  });
  if (!open) return null;
  const lines = helpLines(helpPage.get());
  return (
    <div className="mu-skill-tooltip help-window" role="dialog" aria-label={lines[1].text}>
      {lines.map((line, i) =>
        line.blank ? (
          <div key={i} className="mu-skill-tooltip-gap" />
        ) : (
          <div key={i} className={`mu-skill-tooltip-line color-${line.color}${line.bold ? ' bold' : ''}`}>
            {line.text}
          </div>
        )
      )}
    </div>
  );
});
