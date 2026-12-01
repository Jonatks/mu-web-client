import { describe, expect, it } from 'vitest';
import { askState, combineRequest, decodeState, raiseRequest, storeRequest, wearRequest } from './wire';

describe('earring wire', () => {
  it('reads the earrings, the set bonus, the stones and the carried ones', () => {
    const payload = Uint8Array.of(
      0, 1, 0,
      7, 0, 0, 0, 0xc2, 0x01, 5, 1, 2, 19, 25, 0, 28, 0x26, 0,
      1, 21, 5, 0,
      12, 0,
      1, 20, 0xc9, 0x01, 3,
    );
    expect(decodeState(payload)).toEqual({
      rows: [{ id: 7, num: 450, level: 5, slot: 1, options: [{ id: 19, value: 25 }, { id: 28, value: 38 }] }],
      set: [{ id: 21, value: 5 }],
      stones: 12,
      carried: [{ slot: 20, num: 457, level: 3 }],
    });
  });

  it('writes the requests', () => {
    expect(Array.from(askState())).toEqual([0]);
    expect(Array.from(wearRequest(2, 265))).toEqual([1, 2, 9, 1, 0, 0]);
    expect(Array.from(storeRequest(30))).toEqual([2, 30]);
    expect(Array.from(raiseRequest(300))).toEqual([3, 44, 1, 0, 0]);
    expect(Array.from(combineRequest(300))).toEqual([4, 44, 1, 0, 0]);
  });
});
