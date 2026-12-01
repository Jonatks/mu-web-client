import './style.less';
import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { t } from '@/i18n';
import { MuWindows } from '@/controllers/interface/windowManager';
import { MuItemWindow } from '@/controllers/interface/components/mu_window';
import { MuButton } from '@/controllers/interface/components/mu_button';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { itemBaseName } from '@versions/shared/items/itemsDatabase';
import { earringItem } from '@/modules/earring';
import { errtelKind, KIND_COUNT, Pentagrams } from '@/modules/pentagram';

const WINDOW_ID = 'pentagram';
const button = (label: string, disabled: boolean, onClick: () => void) => (
  <MuButton file="newui_btn_empty.OZT" width={50} height={22} frames={{ up: 0, active: 1, down: 2 }} label={label} labelStyle={{ fontSize: 10 }} disabled={disabled} onClick={onClick} />
);
const KINDS = ['pentagram.kind0', 'pentagram.kind1', 'pentagram.kind2', 'pentagram.kind3'] as const;
/** Pentagrams and errtels are group 12 items; `earringItem` builds a group 12 item for the icon. */
const icon = (num: number) => <ItemIcon item={earringItem(num)} />;

/**
 * The pentagram: the worn pentagram and its four errtel slots on top, the elemental damage and defense they give, the pentagrams and errtels
 * kept, and the ones the hero carries in the inventory, which a click stores. A click on a slot takes its item out.
 */
export const PentagramWindow = observer(() => {
  const open = MuWindows.isOpen('pentagram');
  const [picked, setPicked] = useState<string | null>(null);
  const [carried, setCarried] = useState<number | null>(null);
  useEffect(() => {
    if (open) Pentagrams.refresh();
  }, [open]);
  if (!open) return null;

  const worn = Pentagrams.worn;
  const pickedPentagram = Pentagrams.pentagrams.find(p => `p${p.id}` === picked);
  const pickedErtel = Pentagrams.errtels.find(e => `e${e.id}` === picked);
  const toStore = Pentagrams.carried.find(c => c.slot === carried) ?? null;
  const loose = Pentagrams.errtels.filter(e => e.host === 0);
  const partner = pickedErtel ? Pentagrams.partner(pickedErtel) : undefined;
  const canLevel = !!pickedErtel && pickedErtel.host === 0 && pickedErtel.rate > 0;
  const inSlot = (kind: number) => (worn ? Pentagrams.errtels.find(e => e.host === worn.id && errtelKind(e.num) === kind) : undefined);

  return (
    <MuItemWindow id={WINDOW_ID} className="pentagram" label={t('pentagram.title')} onClose={() => MuWindows.setOpen('pentagram', false)}>
      <div className="window-title" style={{ top: 12 }}>{t('pentagram.title')}</div>
      <div className="pentagram-top" data-no-drag="true">
        <div className="pentagram-slot" onClick={() => worn && Pentagrams.wear()}>
          <div className="pentagram-slot-name">{t('pentagram.slot')}</div>
          <div className="pentagram-slot-icon">{worn && icon(worn.num)}</div>
        </div>
        <div className="pentagram-errtels">
          {Array.from({ length: KIND_COUNT }, (_, kind) => {
            const e = inSlot(kind);
            return (
              <div key={kind} className="pentagram-errtel" title={e ? [t('pentagram.rankLevel', { rank: e.rank, level: e.level }), ...e.texts].join('\n') : undefined} onClick={() => e && Pentagrams.takeOut(e)}>
                <div className="pentagram-slot-name">{t(KINDS[kind])}</div>
                <div className="pentagram-errtel-icon">{e && icon(e.num)}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="pentagram-totals">{t('pentagram.totals', { damage: Pentagrams.damage, defense: Pentagrams.defense })}</div>
      <div className="pentagram-label" style={{ top: 126 }}>{t('pentagram.kept')}</div>
      <div className="pentagram-list pentagram-kept" data-no-drag="true">
        {Pentagrams.pentagrams.length + loose.length === 0 && <div className="pentagram-empty">{t('pentagram.empty')}</div>}
        {Pentagrams.pentagrams.map(p => (
          <div key={`p${p.id}`} className={`pentagram-row${picked === `p${p.id}` ? ' picked' : ''}`} onPointerDown={() => setPicked(`p${p.id}`)}>
            <div className="pentagram-icon">{icon(p.num)}</div>
            <div className="pentagram-text">
              <div className="pentagram-name">{itemBaseName(12, p.num)}</div>
              {p.worn && <div className="pentagram-meta">{t('pentagram.worn')}</div>}
            </div>
          </div>
        ))}
        {loose.map(e => (
          <div key={`e${e.id}`} className={`pentagram-row${picked === `e${e.id}` ? ' picked' : ''}`} onPointerDown={() => setPicked(`e${e.id}`)}>
            <div className="pentagram-icon">{icon(e.num)}</div>
            <div className="pentagram-text">
              <div className="pentagram-name">{itemBaseName(12, e.num)}</div>
              <div className="pentagram-meta">{t('pentagram.rankLevel', { rank: e.rank, level: e.level })}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="pentagram-detail" data-no-drag="true">
        {pickedErtel && (
          <>
            <div className="pentagram-meta">{t('pentagram.rankLevel', { rank: pickedErtel.rank, level: pickedErtel.level })}{pickedErtel.rate > 0 ? ` - ${t('pentagram.chance', { percent: pickedErtel.rate / 100 })}` : ''}</div>
            {pickedErtel.texts.map((text, i) => <div key={i} className="pentagram-option">{text}</div>)}
            {pickedErtel.rate > 0 && <div className="pentagram-meta">{t('pentagram.levelCost', { zen: pickedErtel.zen, runes: pickedErtel.runes, have: Pentagrams.runes })}</div>}
            {pickedErtel.rankZen > 0 && <div className="pentagram-meta">{t('pentagram.rankCost', { zen: pickedErtel.rankZen })}</div>}
          </>
        )}
      </div>
      <div className="pentagram-buttons" data-no-drag="true">
        {button(t('pentagram.wear'), !pickedPentagram, () => pickedPentagram && Pentagrams.wear(pickedPentagram))}
        {button(t('pentagram.insert'), !pickedErtel || pickedErtel.host !== 0 || !worn, () => pickedErtel && Pentagrams.insert(pickedErtel))}
        {button(t('pentagram.levelUp'), !canLevel, () => pickedErtel && Pentagrams.levelUp(pickedErtel))}
        {button(t('pentagram.rankUp'), !partner, () => pickedErtel && partner && Pentagrams.rankUp(pickedErtel, partner))}
      </div>
      <div className="pentagram-label" style={{ top: 330 }}>{t('pentagram.carried')}</div>
      <div className="pentagram-list pentagram-carried" data-no-drag="true">
        {Pentagrams.carried.map(c => (
          <div key={c.slot} className={`pentagram-row${c.slot === carried ? ' picked' : ''}`} onPointerDown={() => setCarried(c.slot)}>
            <div className="pentagram-icon">{icon(c.num)}</div>
            <div className="pentagram-text"><div className="pentagram-name">{itemBaseName(12, c.num)}</div></div>
          </div>
        ))}
      </div>
      <div className="pentagram-store" data-no-drag="true">{button(t('pentagram.store'), !toStore, () => toStore && Pentagrams.store(toStore))}</div>
    </MuItemWindow>
  );
});
