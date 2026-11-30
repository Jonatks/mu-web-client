import './style.less';
import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { runInAction } from 'mobx';
import { MuWindows } from '@/controllers/interface/windowManager';
import { MuText } from '@/controllers/interface/components/mu_text';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { s19Art } from '@/controllers/interface/skinS19';
import { uiClick } from '@/controllers/sound/sfx';
import { globalText } from '@/controllers/assets';
import { Hero } from '@/modules/hero';
import { CashShop, STORAGE_PAGE_SIZE, buyPackage, priceOptions, requestStorage, setShopOpen, useStorageItem, type ShopPackage } from '@/modules/cash_shop';
import { t } from '@/i18n';

/**
 * The in-game shop (`CNewUIInGameShop`) on the Season 19 plate of `IngameShop.ozg`, the original's 640x429
 * `Ingame_shopback`: categories, packages and coins sit where the original puts them (`NewUIInGameShop.h`); the S19
 * plate moved the storage up where the banner was, so its tabs, header and rows are measured on the plate. Picking a
 * package opens the buy box (`CMsgBoxIGSBuySelectItem`).
 */
export const IN_GAME_SHOP = 'in_game_shop';
const WINDOW_ID = 'in-game-shop';
const WIDTH = 640;
const HEIGHT = 429;
const CATEGORY = { x: 13, y: 31, width: 73, height: 27, gap: 6 };
const GRID = { cols: 3, rows: 3, stepX: 122, stepY: 121, nameX: 105, nameY: 40, nameWidth: 104, priceY: 113, iconX: 102, iconY: 51, iconW: 108, iconH: 58 };
const STORAGE = { x: 486, tabY: 124, tabW: 45, tabH: 16, tabGap: 4, headY: 142, rowY: 160, rowH: 17, nameX: 491, nameW: 96 };
const NAME_COLOR = 'rgb(255, 204, 26)';
const PRICE_COLOR = 'rgb(140, 255, 140)';
const DIM = 'rgb(170, 170, 170)';

/** A GlobalText line without its format holes ("WCoin(C) : %s" to "WCoin(C) :"). */
const label = (id: number, fallback: string) => (globalText(id) || fallback).replace(/%[sd]/g, '').trim();

const PlateButton = ({ x, y, width, height, text, onClick, on = false, off = false }: { x: number; y: number; width: number; height: number; text: string; onClick?: () => void; on?: boolean; off?: boolean }) => (
  <div
    className={off ? 'igs-btn off' : 'igs-btn'}
    data-no-drag="true"
    style={{ left: x, top: y, width, height, backgroundImage: `url(${s19Art(off ? 'igs_btn_off' : on ? 'igs_btn_on' : 'igs_btn')})` }}
    onClick={off || !onClick ? undefined : uiClick(onClick)}
  >
    <MuText className="igs-btn-text" color={on ? NAME_COLOR : undefined} text={text} />
  </div>
);

export const InGameShopWindow = observer(() => {
  const open = MuWindows.isOpen(IN_GAME_SHOP) && CashShop.open;
  const close = () => {
    setShopOpen(false);
    runInAction(() => MuWindows.setOpen(IN_GAME_SHOP, false));
  };
  const chrome = useWindowChrome(WINDOW_ID, { width: WIDTH, height: HEIGHT, onClose: close });
  const [category, setCategory] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<ShopPackage | null>(null);
  const [storagePick, setStoragePick] = useState<number | null>(null);
  if (!open) return null;

  const categories = CashShop.categories.filter(c => !c.root).sort((a, b) => a.order - b.order || a.seq - b.seq);
  const current = category ?? categories[0]?.seq ?? 0;
  const packages = CashShop.packages.filter(p => p.category === current && p.forSale).sort((a, b) => a.order - b.order);
  const perPage = GRID.cols * GRID.rows;
  const pages = Math.max(1, Math.ceil(packages.length / perPage));
  const shown = packages.slice(page * perPage, page * perPage + perPage);
  const productName = (seq: number) => CashShop.products.find(p => p.seq === seq)?.name ?? `#${seq}`;
  const chosenStorage = CashShop.storage.find(s => s.storageIndex === storagePick);

  return (
    <div
      ref={chrome.ref as React.Ref<HTMLDivElement>}
      role="dialog"
      aria-label={t('igs.title')}
      className="in-game-shop"
      onPointerDown={chrome.onPointerDown}
      style={{ width: WIDTH, height: HEIGHT, backgroundImage: `url(${s19Art('igs_back')})`, ...chrome.style }}
    >
      {categories.map((c, i) => (
        <PlateButton
          key={c.seq}
          x={CATEGORY.x}
          y={CATEGORY.y + i * (CATEGORY.height + CATEGORY.gap)}
          width={CATEGORY.width}
          height={CATEGORY.height}
          text={c.name}
          on={c.seq === current}
          onClick={() => {
            setCategory(c.seq);
            setPage(0);
            setPicked(null);
          }}
        />
      ))}

      {shown.map((pkg, i) => {
        const col = i % GRID.cols;
        const row = Math.floor(i / GRID.cols);
        const dx = col * GRID.stepX;
        const dy = row * GRID.stepY;
        return (
          <div key={pkg.seq}>
            <MuText className="igs-text igs-center" color={NAME_COLOR} style={{ left: GRID.nameX + dx, top: GRID.nameY + dy, width: GRID.nameWidth }} text={pkg.name} />
            <div
              className="igs-item"
              data-no-drag="true"
              style={{ left: GRID.iconX + dx, top: GRID.iconY + dy, width: GRID.iconW, height: GRID.iconH }}
              onClick={uiClick(() => setPicked(pkg))}
            >
              <ItemIcon item={{ group: pkg.itemCode >> 9, num: pkg.itemCode & 511 }} />
            </div>
            <MuText className="igs-text igs-center" color={PRICE_COLOR} style={{ left: GRID.nameX + dx, top: GRID.priceY + dy, width: GRID.nameWidth }} text={`${pkg.price} ${pkg.priceUnit}`} />
          </div>
        );
      })}

      <PlateButton x={231} y={397} width={20} height={23} text="<" off={page === 0} onClick={() => setPage(page - 1)} />
      <MuText className="igs-text igs-center" style={{ left: 251, top: 404, width: 56 }} text={`${page + 1} / ${pages}`} />
      <PlateButton x={307} y={397} width={20} height={23} text=">" off={page + 1 >= pages} onClick={() => setPage(page + 1)} />

      <MuText className="igs-text igs-center" color={NAME_COLOR} style={{ left: 498, top: 23, width: 122 }} text={Hero.name} />
      {[
        [label(2883, 'WCoin (C)'), CashShop.coins.wcoinC],
        [label(3145, 'WCoin (P)'), CashShop.coins.wcoinP],
        [label(2884, 'Goblin Points'), CashShop.coins.goblin],
      ].map(([name, value], i) => (
        <div key={i}>
          <MuText className="igs-text" style={{ left: 498, top: 39 + i * 14 }} text={String(name)} />
          <MuText className="igs-text igs-right" style={{ left: 548, top: 39 + i * 14, width: 74 }} text={String(value)} />
        </div>
      ))}

      {(['S', 'G'] as const).map((tab, i) => (
        <PlateButton
          key={tab}
          x={STORAGE.x + i * (STORAGE.tabW + STORAGE.tabGap)}
          y={STORAGE.tabY}
          width={STORAGE.tabW}
          height={STORAGE.tabH}
          text={t(tab === 'S' ? 'igs.storage' : 'igs.gifts')}
          on={CashShop.tab === tab}
          onClick={() => {
            setStoragePick(null);
            requestStorage(tab, 1);
          }}
        />
      ))}
      <MuText className="igs-text igs-center" style={{ left: STORAGE.nameX, top: STORAGE.headY, width: STORAGE.nameW }} text={label(2951, t('igs.item'))} />
      {CashShop.storage.slice(0, STORAGE_PAGE_SIZE).map((item, i) => (
        <div
          key={item.storageIndex}
          className={item.storageIndex === storagePick ? 'igs-row picked' : 'igs-row'}
          data-no-drag="true"
          style={{ left: STORAGE.nameX - 4, top: STORAGE.rowY + i * STORAGE.rowH, width: STORAGE.nameW + 40, height: STORAGE.rowH }}
          onClick={uiClick(() => setStoragePick(item.storageIndex))}
        >
          <MuText className="igs-row-text" text={item.gift ? `${productName(item.productSeq)} (${item.sender})` : productName(item.productSeq)} />
        </div>
      ))}
      <PlateButton x={500} y={326} width={20} height={22} text="<" off={CashShop.page <= 1} onClick={() => requestStorage(CashShop.tab, CashShop.page - 1)} />
      <MuText className="igs-text igs-center" style={{ left: 520, top: 331, width: 76 }} text={`${CashShop.page} / ${Math.max(1, CashShop.pages)}`} />
      <PlateButton x={596} y={326} width={20} height={22} text=">" off={CashShop.page >= CashShop.pages} onClick={() => requestStorage(CashShop.tab, CashShop.page + 1)} />
      <PlateButton x={572} y={396} width={52} height={26} text={t('igs.use')} off={!chosenStorage} onClick={() => chosenStorage && useStorageItem(chosenStorage)} />
      <PlateButton x={484} y={392} width={52} height={26} text={t('igs.close')} onClick={close} />

      {CashShop.notice && <MuText className="igs-text" color={CashShop.notice === 'bought' || CashShop.notice === 'used' ? PRICE_COLOR : 'rgb(255, 120, 100)'} style={{ left: 12, top: 400 }} text={t(`igs.notice.${CashShop.notice}`)} />}

      {picked && <BuyBox pkg={picked} onClose={() => setPicked(null)} />}
    </div>
  );
});

/** The buy box (`CMsgBoxIGSBuySelectItem`): the package's price options, one to pick, Buy and Cancel. */
const BuyBox = observer(({ pkg, onClose }: { pkg: ShopPackage; onClose: () => void }) => {
  const options = priceOptions(pkg, CashShop.products);
  const [choice, setChoice] = useState(options[0]?.priceSeq ?? 0);
  const option = options.find(o => o.priceSeq === choice);
  const enough = !!option && CashShop.coins.wcoinC >= option.price;
  return (
    <div className="igs-buy" data-no-drag="true">
      <MuText face="bold" className="igs-text igs-center" color={NAME_COLOR} style={{ left: 0, top: 10, width: 260 }} text={label(2890, t('igs.buyTitle'))} />
      <MuText className="igs-text igs-center" style={{ left: 0, top: 30, width: 260 }} text={pkg.name} />
      {options.map((o, i) => (
        <div key={o.priceSeq} className={o.priceSeq === choice ? 'igs-option picked' : 'igs-option'} style={{ top: 54 + i * 18 }} onClick={uiClick(() => setChoice(o.priceSeq))}>
          <MuText className="igs-row-text" text={`${o.label} - ${o.price} ${pkg.priceUnit}`} />
        </div>
      ))}
      {options.length === 0 && <MuText className="igs-text igs-center" color={DIM} style={{ left: 0, top: 60, width: 260 }} text={t('igs.noOption')} />}
      <PlateButton x={50} y={150} width={75} height={30} text={label(2891, t('igs.buy'))} off={!enough} onClick={() => {
        if (option) buyPackage(pkg, option.priceSeq);
        onClose();
      }} />
      <PlateButton x={140} y={150} width={75} height={30} text={label(229, t('igs.cancel'))} onClick={onClose} />
    </div>
  );
});
