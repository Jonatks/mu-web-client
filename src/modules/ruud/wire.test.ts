import { describe, expect, it } from 'vitest';
import { buyRequest, decodeBalance, decodeBuy, decodeShop } from './wire';

describe('ruud wire', () => {
  it('reads the balance as an unsigned 32-bit number', () => {
    expect(decodeBalance(Uint8Array.of(0, 0xff, 0xff, 0xff, 0xff))).toBe(4294967295);
    expect(decodeBalance(Uint8Array.of(0, 0x10, 0x27, 0, 0))).toBe(10000);
  });

  it('reads the shop products', () => {
    const payload = Uint8Array.of(1, 2, 0, 5, 0, 13, 0x67, 0x01, 0x50, 0xc3, 0, 0, 0, 3, 0, 5, 41, 0, 0xa0, 0x86, 1, 0, 1);
    expect(decodeShop(payload)).toEqual([
      { index: 5, group: 13, num: 359, price: 50000, skill: false },
      { index: 3, group: 5, num: 41, price: 100000, skill: true },
    ]);
  });

  it('reads a buy answer and writes a buy request', () => {
    expect(decodeBuy(Uint8Array.of(2, 1, 5, 0, 0, 0))).toEqual({ result: 1, balance: 5 });
    expect(Array.from(buyRequest(300))).toEqual([2, 44, 1]);
  });
});
