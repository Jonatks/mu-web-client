import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { runInAction } from 'mobx';
import { readFileSync } from 'node:fs';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

// Skills first: they keep the app import cycle in order (versions/shared/skills/readme.md).
await import('@versions/shared/skills/skillVisuals');
const { WindowMenu, chooseWindowMenu, WINDOW_MENU } = await import('.');
const { MAIN_FRAME_BUTTONS } = await import('../../hud/bottom_bar/mainFrameButtons');
const { MuWindows } = await import('@/controllers/interface');
const { SessionExit } = await import('@/modules/session/sessionExit');
const { Social } = await import('@/modules/social/social');

// CNewUIMainFrameWindow's fifth button toggles INTERFACE_WINDOW_MENU (NewUIMainFrameWindow.cpp:866-868).
describe('the window menu', () => {
  it('opens from the main frame\'s fifth button and lists the six entries', () => {
    MAIN_FRAME_BUTTONS[4].toggle();
    expect(MuWindows.isOpen(WINDOW_MENU)).toBe(true);
    const html = renderToStaticMarkup(<WindowMenu />);
    const labels = [...html.matchAll(/class="window-menu-label"[^>]*>([^<]+)</g)].map(m => m[1]);
    expect(labels).toEqual(['System (Esc)', 'Help (F1)', 'Guild (G)', 'Move (M)', 'Map (Tab)', 'Gens Info (B)']);
    MAIN_FRAME_BUTTONS[4].toggle();
    expect(MuWindows.isOpen(WINDOW_MENU)).toBe(false);
  });

  // SetBtnState(MAINFRAME_BTN_WINDOW, true) while it is up (NewUISystem.cpp:945-949, :1427-1430), and
  // UpdateMouseEvent consumes every click under the main frame (NewUIWindowMenu.cpp:110-113).
  it('keeps the main frame button pressed and shields the world while it is up', () => {
    runInAction(() => MuWindows.setOpen(WINDOW_MENU, true));
    expect(MAIN_FRAME_BUTTONS[4].pressed()).toBe(true);
    expect(renderToStaticMarkup(<WindowMenu />)).toContain('window-menu-shield');
    runInAction(() => MuWindows.setOpen(WINDOW_MENU, false));
    expect(MAIN_FRAME_BUTTONS[4].pressed()).toBe(false);
    runInAction(() => MuWindows.setOpen('inventory', true));
    expect(MAIN_FRAME_BUTTONS[2].pressed()).toBe(true);
    runInAction(() => MuWindows.setOpen('inventory', false));
  });

  // UpdateMouseEvent (NewUIWindowMenu.cpp:60-110).
  it('opens the system menu, the guild and the map, closing itself; Move leaves it up', () => {
    const open = () => runInAction(() => MuWindows.setOpen(WINDOW_MENU, true));
    open();
    chooseWindowMenu(0);
    expect(SessionExit.menuOpen).toBe(true);
    expect(MuWindows.isOpen(WINDOW_MENU)).toBe(false);
    SessionExit.closeMenu();
    open();
    chooseWindowMenu(2);
    expect(Social.guildWindowEnabled).toBe(true);
    expect(MuWindows.isOpen(WINDOW_MENU)).toBe(false);
    open();
    chooseWindowMenu(3);
    expect(MuWindows.isOpen('move_command')).toBe(true);
    expect(MuWindows.isOpen(WINDOW_MENU)).toBe(true);
    chooseWindowMenu(4);
    expect(MuWindows.isOpen('minimap')).toBe(true);
    expect(MuWindows.isOpen(WINDOW_MENU)).toBe(false);
  });

  // The shield only guards the world: over a window it ate every click and wheel on Move and the inventory.
  it('keeps its shield under the windows', async () => {
    const { WINDOW_Z_BASE } = await import('@/controllers/interface/windowManager');
    const css = readFileSync(new URL('./style.less', import.meta.url), 'utf8');
    const z = Number(/\.window-menu-shield\s*\{[^}]*z-index:\s*(\d+)/.exec(css)?.[1]);
    expect(z).toBeLessThan(WINDOW_Z_BASE);
  });
});
