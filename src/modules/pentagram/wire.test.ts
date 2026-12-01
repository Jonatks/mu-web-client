import { describe, expect, it } from 'vitest';
import { askState, decodeState, errtelKind, insertRequest, levelUpRequest, rankUpRequest, storeRequest, takeOutRequest, wearRequest } from './wire';

describe('pentagram wire', () => {
  it('reads the pentagrams, the errtels, the carried items and the totals', () => {
    const text = Array.from(new TextEncoder().encode('Elemental Damage +33'));
    const payload = Uint8Array.of(
      0, 1, 0, 3, 0, 0, 0, 0xd7, 0, 1, 1, 0, 9, 0, 0, 0, 0xdd, 0, 3, 0, 0, 0, 1, 3, 0x28, 0x23, 0xa0, 0x86, 1, 0, 1, 0xa0, 0x86, 1, 0, 1, text.length, ...text, 1, 40, 0xe7, 0, 0x2a, 0, 0x34, 0, 7, 0,
    );
    expect(decodeState(payload)).toEqual({
      pentagrams: [{ id: 3, num: 215, worn: true }],
      errtels: [{ id: 9, num: 221, host: 3, rank: 1, level: 3, rate: 9000, zen: 100000, runes: 1, rankZen: 100000, texts: ['Elemental Damage +33'] }],
      carried: [{ slot: 40, num: 231 }],
      damage: 42,
      defense: 52,
      runes: 7,
    });
  });

  it('knows the errtel kinds', () => {
    expect([221, 222, 231, 232, 241, 242, 251, 252, 261, 505, 506, 507, 508, 215].map(errtelKind)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 0, 1, 2, 3, -1]);
  });

  it('writes the requests', () => {
    expect(Array.from(askState())).toEqual([0]);
    expect(Array.from(wearRequest(300))).toEqual([1, 44, 1, 0, 0]);
    expect(Array.from(storeRequest(30))).toEqual([2, 30]);
    expect(Array.from(insertRequest(9, 3))).toEqual([3, 9, 0, 0, 0, 3, 0, 0, 0]);
    expect(Array.from(takeOutRequest(9))).toEqual([4, 9, 0, 0, 0]);
    expect(Array.from(levelUpRequest(9))).toEqual([5, 9, 0, 0, 0]);
    expect(Array.from(rankUpRequest(9, 12))).toEqual([6, 9, 0, 0, 0, 12, 0, 0, 0]);
  });
});
