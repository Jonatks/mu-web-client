import { describe, expect, it } from 'vitest';
import { parseCategories, parsePackages, parseProducts, priceOptions, scriptFolder } from './script';

// Made-up lines in the Season 19 layout (25 package fields, 17 product fields).
const PACKAGES = [
  '2@0@1@Blessing@170@60@@@182@184@20100526194000@20190531124000@177@1@Buffs@Coins@181@200@0@1|@7392@2@2@1|2|@1',
  '2@1@2@Talisman@170@1000@@@182@185@20100526194000@20190531124000@177@1@Buffs@Coins@181@200@0@2|@6835@2@1@1|@1',
].join('\r\n');
const PRODUCTS = [
  '1@Blessing@Quantity@1@EA@60@1@142@145@1@144@673@518@7392@7@138@680',
  '1@Blessing@Quantity@10@EA@600@2@142@145@1@144@673@518@7392@7@138@680',
  '2@Talisman@Quantity@255@EA@1000@0@142@145@1@144@673@518@6835@7@138@680',
].join('\r\n');

describe('in-game shop script', () => {
  it('reads categories', () => {
    expect(parseCategories('1@Coin Shop@200@201@1@1@1\r\n2@Buffs@200@201@1@1@0')).toEqual([
      { seq: 1, name: 'Coin Shop', parent: 1, order: 1, root: true },
      { seq: 2, name: 'Buffs', parent: 1, order: 1, root: false },
    ]);
  });

  it('reads packages, their flags, products, item and prices', () => {
    const [bless, talisman] = parsePackages(PACKAGES);
    expect(bless).toMatchObject({ category: 2, seq: 1, name: 'Blessing', price: 60, forSale: true, giftable: true, products: [1], itemCode: 7392, prices: [1, 2], cashType: 0 });
    expect(talisman?.giftable).toBe(false);
  });

  it('lists price options, with sequence 0 for a single one', () => {
    const products = parseProducts(PRODUCTS);
    const [bless, talisman] = parsePackages(PACKAGES);
    expect(bless && priceOptions(bless, products)).toEqual([
      { priceSeq: 1, price: 60, label: 'Quantity 1 EA' },
      { priceSeq: 2, price: 600, label: 'Quantity 10 EA' },
    ]);
    expect(talisman && priceOptions(talisman, products)).toEqual([{ priceSeq: 0, price: 1000, label: 'Quantity 255 EA' }]);
  });

  it('names the script folder', () => {
    expect(scriptFolder(0, 0, 0)).toBe('000.0000.000');
    expect(scriptFolder(512, 2012, 84)).toBe('512.2012.084');
  });
});
