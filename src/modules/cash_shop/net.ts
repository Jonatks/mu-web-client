import { runInAction } from 'mobx';
import { EventBus } from '@/core/eventBus';
import {
  CashShopGiftStorageItemPacket,
  CashShopItemBuyResultPacket,
  CashShopOpenStateResponsePacket,
  CashShopPointInfoPacket,
  CashShopScriptVersionPacket,
  CashShopStorageItemConsumeResultPacket,
  CashShopStorageItemPacket,
  CashShopStorageListResponsePacket,
} from '@versions/shared/packets/ServerToClientPackets';
import { CashShop, loadScript, requestPoints, requestStorage } from './state';

/** Buy results (inline enum of `CashShopItemBuyResult`): 0 done, 1 not enough coins, 2 storage full, 3 sold out, 4 not available. */
const BUY_NOTICE = ['bought', 'noCoins', 'storageFull', 'notAvailable', 'notAvailable'] as const;

/** Registers this module's packet listeners (see ../module.ts). */
export function installNet(): void {
  EventBus.on('CashShopScriptVersion', packet => {
    const p = new CashShopScriptVersionPacket(packet);
    void loadScript(p.SaleZone, p.Year, p.YearId);
  });

  // The server allows the opening (safezone, standing, not trading); then the client asks points and storage.
  EventBus.on('CashShopOpenStateResponse', packet => {
    const allowed = new CashShopOpenStateResponsePacket(packet).IsAllowed;
    runInAction(() => {
      CashShop.open = allowed;
      CashShop.refused = !allowed;
      CashShop.notice = '';
    });
    if (!allowed) return;
    requestPoints();
    requestStorage('S', 1);
  });

  EventBus.on('CashShopPointInfo', packet => {
    const p = new CashShopPointInfoPacket(packet);
    runInAction(() => (CashShop.coins = { wcoinC: p.WCoinC, wcoinP: p.WCoinP, goblin: p.GoblinPoints }));
  });

  EventBus.on('CashShopStorageListResponse', packet => {
    const p = new CashShopStorageListResponsePacket(packet);
    runInAction(() => {
      CashShop.pages = p.TotalPages;
      CashShop.storage = [];
    });
  });

  EventBus.on('CashShopStorageItem', packet => {
    const p = new CashShopStorageItemPacket(packet);
    const item = { storageIndex: p.StorageIndex, itemSequence: p.ItemSequence, productSeq: p.ProductSequence, priceSeq: p.PriceSequence, gift: false, sender: '', message: '' };
    runInAction(() => CashShop.storage.push(item));
  });

  EventBus.on('CashShopGiftStorageItem', packet => {
    const p = new CashShopGiftStorageItemPacket(packet);
    const item = { storageIndex: p.StorageIndex, itemSequence: p.ItemSequence, productSeq: p.ProductSequence, priceSeq: p.PriceSequence, gift: true, sender: p.SenderName, message: p.Message };
    runInAction(() => CashShop.storage.push(item));
  });

  // Points are asked again after a buy and after a use (OpenMU docs/CashShop.md, "Client behaviour").
  EventBus.on('CashShopItemBuyResult', packet => {
    const result = Number(new CashShopItemBuyResultPacket(packet).Result);
    runInAction(() => (CashShop.notice = BUY_NOTICE[result] ?? 'failed'));
    requestPoints();
    if (result === 0) requestStorage(CashShop.tab, CashShop.page);
  });

  EventBus.on('CashShopStorageItemConsumeResult', packet => {
    const ok = Number(new CashShopStorageItemConsumeResultPacket(packet).Result) === 0;
    runInAction(() => (CashShop.notice = ok ? 'used' : 'failed'));
    requestPoints();
    requestStorage(CashShop.tab, ok ? 1 : CashShop.page);
  });
}
