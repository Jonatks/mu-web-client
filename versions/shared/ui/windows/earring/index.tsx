import './style.less';
import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { t } from '@/i18n';
import { MuWindows } from '@/controllers/interface/windowManager';
import { MuItemWindow } from '@/controllers/interface/components/mu_window';
import { MuButton } from '@/controllers/interface/components/mu_button';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { itemBaseName } from '@versions/shared/items/itemsDatabase';
import { type EarringOption, type EarringRow, Earrings, earringItem, COMBINE_MIN_LEVEL, LEFT, MAX_LEVEL, RIGHT } from '@/modules/earring';

const WINDOW_ID = 'earring';
const button = (label: string, disabled: boolean, onClick: () => void) => (
  <MuButton file="newui_btn_empty.OZT" width={52} height={22} frames={{ up: 0, active: 1, down: 2 }} label={label} labelStyle={{ fontSize: 10 }} disabled={disabled} onClick={onClick} />
);
const line = (o: EarringOption) => t(`earring.opt.${o.id}` as 'earring.opt.19', { v: o.value });

/**
 * The earring box: the left and right slots on top, the earrings kept below, what the picked one gives and costs to raise, and the ones the
 * hero carries in the inventory, which a click stores. A click on a slot empties it. The server applies the options of the worn ones.
 */
export const EarringWindow = observer(() => {
  const open = MuWindows.isOpen('earring');
  const [picked, setPicked] = useState<number | null>(null);
  const [carried, setCarried] = useState<number | null>(null);
  useEffect(() => {
    if (open) Earrings.refresh();
  }, [open]);
  if (!open) return null;

  const chosen = Earrings.rows.find(r => r.id === picked) ?? null;
  const toStore = Earrings.carried.find(c => c.slot === carried) ?? null;
  const side = chosen ? (chosen.num >= 457 ? RIGHT : LEFT) : 0;

  const slotBox = (slotSide: number, row: EarringRow | undefined, label: string) => (
    <div className="earring-slot" data-no-drag="true" onClick={() => row && Earrings.wear(slotSide)}>
      <div className="earring-slot-name">{label}</div>
      <div className="earring-slot-icon">{row && <ItemIcon item={earringItem(row.num, row.level)} />}</div>
    </div>
  );

  return (
    <MuItemWindow id={WINDOW_ID} className="earring" label={t('earring.title')} onClose={() => MuWindows.setOpen('earring', false)}>
      <div className="window-title" style={{ top: 12 }}>{t('earring.title')}</div>
      <div className="earring-slots">
        {slotBox(LEFT, Earrings.left, t('earring.left'))}
        {slotBox(RIGHT, Earrings.right, t('earring.right'))}
      </div>
      <div className="earring-label" style={{ top: 108 }}>{t('earring.box')}</div>
      <div className="earring-list earring-kept" data-no-drag="true">
        {Earrings.rows.length === 0 && <div className="earring-empty">{t('earring.empty')}</div>}
        {Earrings.rows.map(r => (
          <div key={r.id} className={`earring-row${r.id === picked ? ' picked' : ''}`} onPointerDown={() => setPicked(r.id)}>
            <div className="earring-icon"><ItemIcon item={earringItem(r.num, r.level)} /></div>
            <div className="earring-text">
              <div className="earring-name">{itemBaseName(12, r.num)} {t('earring.level', { level: r.level })}</div>
              <div className="earring-meta">{r.slot === LEFT ? t('earring.left') : r.slot === RIGHT ? t('earring.right') : ''}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="earring-info" data-no-drag="true">
        {chosen?.options.map(o => <div key={o.id}>{line(o)}</div>)}
        {!chosen && Earrings.set.length > 0 && <div className="earring-set">{t('earring.set')}</div>}
        {!chosen && Earrings.set.map(o => <div key={o.id}>{line(o)}</div>)}
        <div className="earring-meta">{t('earring.stones', { n: Earrings.stones })}</div>
      </div>
      <div className="earring-buttons" data-no-drag="true">
        {button(t('earring.wear'), !chosen, () => chosen && Earrings.wear(side, chosen))}
        {button(t('earring.raise'), !chosen || chosen.level >= MAX_LEVEL, () => chosen && Earrings.raise(chosen))}
        {button(t('earring.combine'), !chosen || chosen.level < COMBINE_MIN_LEVEL, () => chosen && Earrings.combine(chosen))}
      </div>
      <div className="earring-label" style={{ top: 330 }}>{t('earring.carried')}</div>
      <div className="earring-list earring-carried" data-no-drag="true">
        {Earrings.carried.map(c => (
          <div key={c.slot} className={`earring-row${c.slot === carried ? ' picked' : ''}`} onPointerDown={() => setCarried(c.slot)}>
            <div className="earring-icon"><ItemIcon item={earringItem(c.num, c.level)} /></div>
            <div className="earring-text"><div className="earring-name">{itemBaseName(12, c.num)} {t('earring.level', { level: c.level })}</div></div>
          </div>
        ))}
      </div>
      <div className="earring-store" data-no-drag="true">{button(t('earring.store'), !toStore, () => toStore && Earrings.store(toStore))}</div>
    </MuItemWindow>
  );
});
