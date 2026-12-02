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
import { EXCHANGES, MAIN, Muun, muunItem, SUB, type MuunRow } from '@/modules/muun';
import { timeLeft } from '@/modules/gremory';

const WINDOW_ID = 'muun';
const button = (label: string, disabled: boolean, onClick: () => void) => (
  <MuButton file="newui_btn_empty.OZT" width={44} height={22} frames={{ up: 0, active: 1, down: 2 }} label={label} labelStyle={{ fontSize: 10 }} disabled={disabled} onClick={onClick} />
);

/**
 * The Muun inventory: the main and sub slots on top, the Muuns kept below, and the ones the hero carries in the
 * inventory, which a click stores. A click on a slot empties it. The server applies the options of the equipped ones.
 */
export const MuunWindow = observer(() => {
  const open = MuWindows.isOpen('muun');
  const [picked, setPicked] = useState<number | null>(null);
  const [carried, setCarried] = useState<number | null>(null);
  const [trading, setTrading] = useState(false);
  const [deal, setDeal] = useState<number | null>(null);
  const [hover, setHover] = useState<{ num: number; x: number; y: number } | null>(null);
  useEffect(() => {
    if (open) Muun.refresh();
  }, [open]);
  if (!open) return null;

  const chosen = Muun.rows.find(r => r.id === picked) ?? null;
  const copy = chosen ? Muun.rows.find(r => r.id !== chosen.id && r.num === chosen.num && r.level === 1 && !r.slot && r.seconds > 0) : undefined;
  const toStore = Muun.carried.find(c => c.slot === carried) ?? null;
  const hovered = hover ? muunItem(hover.num) : null;
  const hoverOf = (num: number) => ({
    onPointerMove: (e: React.PointerEvent) => setHover({ num, x: e.clientX, y: e.clientY }),
  });

  const slotBox = (slot: number, row: MuunRow | undefined, label: string) => (
    <div className="muun-slot" data-no-drag="true" onClick={() => row && Muun.equip(slot)} {...(row ? hoverOf(row.num) : {})}>
      <div className="muun-slot-name">{label}</div>
      <div className="muun-slot-icon">{row && <ItemIcon item={muunItem(row.num)} />}</div>
    </div>
  );

  return (
    <MuItemWindow id={WINDOW_ID} className="muun" label={t('muun.title')} onClose={() => MuWindows.setOpen('muun', false)}>
      <div className="window-title" style={{ top: 12 }}>{t('muun.title')}</div>
      <div className="muun-slots">
        {slotBox(MAIN, Muun.main, t('muun.main'))}
        {slotBox(SUB, Muun.sub, t('muun.sub'))}
      </div>
      <div className="muun-label" style={{ top: 112 }}>{t('muun.inventory')}</div>
      <div className="muun-trade-toggle" data-no-drag="true">{button(t('muun.exchange'), false, () => setTrading(!trading))}</div>
      {trading ? (
        <>
          <div className="muun-list muun-kept" data-no-drag="true" onPointerLeave={() => setHover(null)}>
            {EXCHANGES.map(x => (
              <div key={x.id} className={`muun-row${x.id === deal ? ' picked' : ''}`} onPointerDown={() => setDeal(x.id)} {...hoverOf(x.output)}>
                <div className="muun-icon"><ItemIcon item={muunItem(x.input)} /></div>
                <div className="muun-text">{`${x.count} × ${itemBaseName(15, x.input)}`}</div>
                <div className="muun-icon"><ItemIcon item={muunItem(x.output)} /></div>
              </div>
            ))}
          </div>
          <div className="muun-buttons" data-no-drag="true">
            {button(t('muun.exchangeDo'), deal === null, () => deal !== null && Muun.exchange(deal))}
          </div>
        </>
      ) : (
      <>
      <div className="muun-list muun-kept" data-no-drag="true" onPointerLeave={() => setHover(null)}>
        {Muun.rows.length === 0 && <div className="muun-empty">{t('muun.empty')}</div>}
        {Muun.rows.map(r => (
          <div key={r.id} className={`muun-row${r.id === picked ? ' picked' : ''}${r.seconds <= 0 ? ' over' : ''}`} onPointerDown={() => setPicked(r.id)} {...hoverOf(r.num)}>
            <div className="muun-icon"><ItemIcon item={muunItem(r.num)} /></div>
            <div className="muun-text">
              <div className="muun-name">{itemBaseName(15, r.num)}</div>
              <div className="muun-meta">
                {t('muun.level', { level: r.level })} · {r.seconds > 0 ? timeLeft(r.seconds) : t('muun.over')}
                {r.slot === MAIN ? ` · ${t('muun.main')}` : r.slot === SUB ? ` · ${t('muun.sub')}` : ''}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="muun-buttons" data-no-drag="true">
        {button(t('muun.equipMain'), !chosen, () => chosen && Muun.equip(MAIN, chosen))}
        {button(t('muun.equipSub'), !chosen, () => chosen && Muun.equip(SUB, chosen))}
        {button(t('muun.merge'), !chosen || !copy, () => chosen && copy && Muun.merge(chosen, copy))}
        {button(t('muun.evolve'), !chosen, () => chosen && Muun.evolve(chosen))}
      </div>
      </>
      )}
      <div className="muun-label" style={{ top: 292 }}>{t('muun.carried')}</div>
      <div className="muun-list muun-carried" data-no-drag="true" onPointerLeave={() => setHover(null)}>
        {Muun.carried.map(c => (
          <div key={c.slot} className={`muun-row${c.slot === carried ? ' picked' : ''}`} onPointerDown={() => setCarried(c.slot)} {...hoverOf(c.num)}>
            <div className="muun-icon"><ItemIcon item={muunItem(c.num)} /></div>
            <div className="muun-text"><div className="muun-name">{itemBaseName(15, c.num)}</div></div>
          </div>
        ))}
      </div>
      <div className="muun-store" data-no-drag="true">{button(t('muun.store'), !toStore, () => toStore && Muun.store(toStore))}</div>
      {hovered && hover && <ItemTooltip item={hovered} x={hover.x} y={hover.y} />}
    </MuItemWindow>
  );
});
