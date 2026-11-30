/**
 * The in-game shop catalog the client reads from its script (`Data/InGameShopScript/<zone>.<year>.<id>/`): one record
 * per line, fields split by `@`, lists by `|`, CP949. The field order is the original's (`ShopListManager/ShopPackage.cpp`,
 * `ShopProduct.cpp`, `ShopCategory.cpp`); the Season 19 package has no `CashType` and `CashTypeFlag` at the end.
 */

export interface ShopCategory {
  seq: number;
  name: string;
  /** ParentProductDisplaySeq. */
  parent: number;
  order: number;
  root: boolean;
}

export interface ShopPackage {
  /** ProductDisplaySeq: the category it shows in (a package can be in several). */
  category: number;
  order: number;
  seq: number;
  name: string;
  price: number;
  description: string;
  forSale: boolean;
  giftable: boolean;
  priceUnit: string;
  products: number[];
  /** InGamePackageID: the item shown, `group * 512 + number`. */
  itemCode: number;
  /** PriceSeqList: the price options; empty for a bundle. */
  prices: number[];
  cashType: number;
}

export interface ShopProduct {
  seq: number;
  name: string;
  property: string;
  value: string;
  unit: string;
  price: number;
  priceSeq: number;
  itemCode: number;
  propertySeq: number;
  unitType: number;
}

const lines = (text: string) => text.split(/\r?\n/).filter(l => l.trim()).map(l => l.split('@'));
const int = (s: string | undefined) => Number.parseInt(s ?? '', 10) || 0;
const list = (s: string | undefined) => (s ?? '').split('|').filter(Boolean).map(int);

export const parseCategories = (text: string): ShopCategory[] =>
  lines(text).map(f => ({ seq: int(f[0]), name: f[1] ?? '', parent: int(f[4]), order: int(f[5]), root: int(f[6]) === 1 }));

/** SalesFlag 182 and GiftFlag 184 are "yes" (`ShopPackage.h`). */
export const parsePackages = (text: string): ShopPackage[] =>
  lines(text).map(f => ({
    category: int(f[0]),
    order: int(f[1]),
    seq: int(f[2]),
    name: f[3] ?? '',
    price: int(f[5]),
    description: f[6] ?? '',
    forSale: int(f[8]) === 182,
    giftable: int(f[9]) === 184,
    priceUnit: f[15] ?? '',
    products: list(f[19]),
    itemCode: int(f[20]),
    prices: list(f[23]),
    cashType: int(f[25]),
  }));

export const parseProducts = (text: string): ShopProduct[] =>
  lines(text).map(f => ({
    seq: int(f[0]),
    name: f[1] ?? '',
    property: f[2] ?? '',
    value: f[3] ?? '',
    unit: f[4] ?? '',
    price: int(f[5]),
    priceSeq: int(f[6]),
    itemCode: int(f[13]),
    propertySeq: int(f[14]),
    unitType: int(f[16]),
  }));

/** The folder of a script version: `000.0000.000`. */
export const scriptFolder = (zone: number, year: number, id: number): string =>
  `${String(zone).padStart(3, '0')}.${String(year).padStart(4, '0')}.${String(id).padStart(3, '0')}`;

/** One price option of a package: its price sequence, the price, and what it says (quantity or period). */
export interface PriceOption {
  priceSeq: number;
  price: number;
  label: string;
}

/**
 * The price options of a package, in the order of its list; a product line per property, the first one names it. With
 * one option its products carry price sequence 0, and so does the buy request (OpenMU docs/CashShop.md, "Protocol").
 */
export function priceOptions(pkg: ShopPackage, products: ShopProduct[]): PriceOption[] {
  if (pkg.prices.length <= 1) {
    const own = products.filter(p => pkg.products.includes(p.seq));
    const first = own[0];
    return first ? [{ priceSeq: 0, price: first.price, label: own.map(p => `${p.property} ${p.value} ${p.unit}`).join(', ') }] : [];
  }
  return pkg.prices.flatMap(priceSeq => {
    const lines = products.filter(p => p.priceSeq === priceSeq && pkg.products.includes(p.seq));
    const first = lines[0];
    return first ? [{ priceSeq, price: first.price, label: lines.map(p => `${p.property} ${p.value} ${p.unit}`).join(', ') }] : [];
  });
}
