import './style.less';
import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { t } from '@/i18n';
import { MuWindows } from '@/controllers/interface/windowManager';
import { MuItemWindow } from '@/controllers/interface/components/mu_window';
import { MuButton } from '@/controllers/interface/components/mu_button';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { ItemTooltip } from '../../components/item_tooltip';
import { itemBaseName } from '@versions/shared/items/itemsDatabase';
import { Gremory, timeLeft } from '@/modules/gremory';
import type { TextKey } from '@/i18n';

const WINDOW_ID = 'gremory-case';

/** The text of each source (the type of GremoryCase.xml); one the table does not know is a plain event. */
const SOURCES: Record<number, TextKey> = {
  1: 'gremory.source.chaosCastle',
  2: 'gremory.source.bloodCastle',
  3: 'gremory.source.illusionTemple',
  4: 'gremory.source.doppelganger',
  13: 'gremory.source.devilSquare',
  14: 'gremory.source.imperialGuardian',
  100: 'gremory.source.gift',
};

/**
 * The Gremory Case: the rewards of the events wait here until their time is over. A click picks one and the button
 * moves it to the inventory (the server checks the room); the list asks the server again whenever the window opens.
 */
export const GremoryCaseWindow = observer(() => {
  const open = MuWindows.isOpen('gremory_case');
  const [picked, setPicked] = useState<number | null>(null);
  const [hover, setHover] = useState<{ id: number; x: number; y: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!open) return;
    Gremory.refresh();
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [open]);
  if (!open) return null;

  const chosen = Gremory.rows.find(r => r.id === picked) ?? null;
  const hovered = Gremory.rows.find(r => r.id === hover?.id)?.item ?? null;

  return (
    <MuItemWindow id={WINDOW_ID} className="gremory-case" label={t('gremory.title')} onClose={() => MuWindows.setOpen('gremory_case', false)}>
      <div className="window-title" style={{ top: 12 }}>{t('gremory.title')}</div>
      <div className="gremory-list" data-no-drag="true" onPointerLeave={() => setHover(null)}>
        {Gremory.rows.length === 0 && <div className="gremory-empty">{t('gremory.empty')}</div>}
        {Gremory.rows.map(r => (
          <div
            key={r.id}
            className={`gremory-row${r.id === picked ? ' picked' : ''}`}
            onPointerDown={() => setPicked(r.id)}
            onPointerMove={e => setHover({ id: r.id, x: e.clientX, y: e.clientY })}
          >
            <div className="gremory-icon"><ItemIcon item={r.item} /></div>
            <div className="gremory-text">
              <div className="gremory-name">{itemBaseName(r.item.group, r.item.num)}</div>
              <div className="gremory-meta">{t(SOURCES[r.source] ?? 'gremory.source.event')}</div>
              <div className="gremory-left">{t('gremory.left', { time: timeLeft((r.endsAt - now) / 1000) })}</div>
            </div>
          </div>
        ))}
      </div>
      {hovered && hover && <ItemTooltip item={hovered} x={hover.x} y={hover.y} />}
      <div className="gremory-claim" data-no-drag="true">
        <MuButton
          file="newui_btn_empty.OZT"
          width={108}
          height={29}
          frames={{ up: 0, active: 1, down: 2 }}
          label={t('gremory.claim')}
          labelStyle={{ fontSize: 11 }}
          disabled={!chosen}
          onClick={() => chosen && Gremory.claim(chosen)}
        />
      </div>
    </MuItemWindow>
  );
});
