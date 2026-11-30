/**
 * The in-game shop (`CNewUIInGameShop`, `InGameShopSystem.cpp`): the catalog from the client's script, the account's
 * coins and its storage, and the requests (OpenMU's `D2` group, docs/CashShop.md there). The shop stays locked until
 * the server sends the script version (`D2 0C`).
 */
import { observable, runInAction } from 'mobx';
import { Session } from '../session';
import { downloadDataFile } from '@/controllers/assets/mu';
import {
  CashShopItemBuyRequestPacket,
  CashShopOpenStatePacket,
  CashShopPointInfoRequestPacket,
  CashShopStorageItemConsumeRequestPacket,
  CashShopStorageListRequestPacket,
} from '@versions/shared/packets/ClientToServerPackets';
import { parseCategories, parsePackages, parseProducts, scriptFolder, type ShopCategory, type ShopPackage, type ShopProduct } from './script';

/** One item in the storage: what `D2 0D`/`0E` say, the indexes the use request echoes. */
export interface StorageItem {
  storageIndex: number;
  itemSequence: number;
  productSeq: number;
  priceSeq: number;
  gift: boolean;
  sender: string;
  message: string;
}

/** Storage tabs of the list request: `'S'` own, `'G'` gifts (`CNewUIInGameShop`). */
export type StorageTab = 'S' | 'G';

/** Items per storage page (OpenMU docs/CashShop.md, "Client behaviour"). */
export const STORAGE_PAGE_SIZE = 9;

/** The coin index of the Season 19 catalog's "WCoin" packages (OpenMU's WCoin (C), 508). */
export const WCOIN_C = 508;

export const CashShop = observable({
  /** The script version is in and the catalog read. */
  ready: false,
  open: false,
  /** The last opening was refused (outside a safezone, trading, moving). */
  refused: false,
  categories: [] as ShopCategory[],
  packages: [] as ShopPackage[],
  products: [] as ShopProduct[],
  coins: { wcoinC: 0, wcoinP: 0, goblin: 0 },
  tab: 'S' as StorageTab,
  storage: [] as StorageItem[],
  page: 1,
  pages: 0,
  /** The last buy or use answer, for the window's message line. */
  notice: '' as '' | 'bought' | 'used' | 'noCoins' | 'storageFull' | 'notAvailable' | 'failed',
});

/** Loads the catalog of a script version (D2 0C). */
export async function loadScript(zone: number, year: number, id: number): Promise<void> {
  const folder = `InGameShopScript/${scriptFolder(zone, year, id)}/`;
  const text = async (name: string) => new TextDecoder('euc-kr').decode(await downloadDataFile(folder + name));
  try {
    const [categories, packages, products] = await Promise.all([text('IBSCategory.txt'), text('IBSPackage.txt'), text('IBSProduct.txt')]);
    runInAction(() => {
      CashShop.categories = parseCategories(categories);
      CashShop.packages = parsePackages(packages);
      CashShop.products = parseProducts(products);
      CashShop.ready = true;
    });
  } catch (error) {
    console.warn('[cash shop] no script', folder, error);
  }
}

/** Opens (asks the server) or closes the shop. The answer, `D2 02`, opens it (net.ts). */
export function setShopOpen(open: boolean): void {
  if (!open) runInAction(() => (CashShop.open = false));
  const p = CashShopOpenStatePacket.createPacket();
  p.IsClosed = !open;
  Session.sendToGS(p.buffer);
}

export function requestPoints(): void {
  Session.sendToGS(CashShopPointInfoRequestPacket.createPacket().buffer);
}

/** Asks a storage page (one-based); the list comes as `D2 06` and one `0D`/`0E` per item. */
export function requestStorage(tab: StorageTab = CashShop.tab, page = 1): void {
  runInAction(() => {
    CashShop.tab = tab;
    CashShop.page = page;
    CashShop.storage = [];
  });
  const p = CashShopStorageListRequestPacket.createPacket();
  p.PageIndex = page;
  p.InventoryType = tab.charCodeAt(0);
  Session.sendToGS(p.buffer);
}

/** Buys a package with one price option (sequence 0 for a single one; see script.ts). */
export function buyPackage(pkg: ShopPackage, priceSeq: number): void {
  const p = CashShopItemBuyRequestPacket.createPacket();
  p.PackageMainIndex = pkg.seq;
  p.Category = pkg.category;
  p.ProductMainIndex = priceSeq;
  p.ItemIndex = pkg.itemCode;
  p.CoinIndex = WCOIN_C;
  p.MileageFlag = 0;
  Session.sendToGS(p.buffer);
}

/** Uses a storage item: its items go to the inventory. */
export function useStorageItem(item: StorageItem): void {
  const p = CashShopStorageItemConsumeRequestPacket.createPacket();
  p.BaseItemCode = item.storageIndex;
  p.MainItemCode = item.itemSequence;
  p.ItemIndex = 0;
  p.ProductType = item.gift ? 'G'.charCodeAt(0) : 'S'.charCodeAt(0);
  Session.sendToGS(p.buffer);
}
