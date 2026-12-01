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
import { Ruud, productItem } from '@/modules/ruud';
import { goldColor } from '@/controllers/item_rules';

const WINDOW_ID = 'ruud-shop';

/**
 * The Ruud shop of Priest James: the products of the hero's class (the server sends them), each with its Ruud price.
 * A click picks one and the button buys it; the server charges the Ruud and puts the item in the inventory.
 */
export const RuudShopWindow = observer(() => {
  const [picked, setPicked] = useState<number | null>(null);
  const [hover, setHover] = useState<{ index: number; x: number; y: number } | null>(null);
  const open = MuWindows.isOpen('ruud_shop');
  useEffect(() => {
    if (!open) return;
    Ruud.refresh();
    Ruud.loadShop();
  }, [open]);
  if (!open) return null;
  const rows = Ruud.products.map(p => ({ p, item: productItem(p) }));
  const chosen = rows.find(r => r.p.index === picked)?.p ?? null;
  const hovered = rows.find(r => r.p.index === hover?.index)?.item ?? null;

  return (
    <MuItemWindow id={WINDOW_ID} className="ruud-shop" onClose={() => MuWindows.setOpen('ruud_shop', false)}>
      <div className="window-title" style={{ top: 12 }}>{t('ruud.title')}</div>
      <div className="ruud-balance" style={{ color: goldColor(Ruud.balance) }}>
        {t('ruud.balance')} {Ruud.balance.toLocaleString('en-US')}
      </div>
      <div className="ruud-list" data-no-drag="true" onPointerLeave={() => setHover(null)}>
        {rows.length === 0 && <div className="ruud-empty">{t('ruud.empty')}</div>}
        {rows.map(({ p, item }) => (
          <div
            key={p.index}
            className={`ruud-row${p.index === picked ? ' picked' : ''}${p.price > Ruud.balance ? ' poor' : ''}`}
            onPointerDown={() => setPicked(p.index)}
            onPointerMove={e => setHover({ index: p.index, x: e.clientX, y: e.clientY })}
          >
            <div className="ruud-icon"><ItemIcon item={item} /></div>
            <div className="ruud-name">{itemBaseName(p.group, p.num)}</div>
            <div className="ruud-price">{p.price.toLocaleString('en-US')}</div>
          </div>
        ))}
      </div>
      {hovered && hover && <ItemTooltip item={hovered} x={hover.x} y={hover.y} context="shop" />}
      <div className="ruud-buy" data-no-drag="true">
        <MuButton
          file="newui_btn_empty.OZT"
          width={108}
          height={29}
          frames={{ up: 0, active: 1, down: 2 }}
          label={t('ruud.buy')}
          labelStyle={{ fontSize: 11 }}
          disabled={!chosen || chosen.price > Ruud.balance}
          onClick={() => chosen && Ruud.buy(chosen)}
        />
      </div>
    </MuItemWindow>
  );
});
