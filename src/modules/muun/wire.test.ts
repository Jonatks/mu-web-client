import { describe, expect, it } from 'vitest';
import { askState, decodeState, equipRequest, EXCHANGES, evolveRequest, exchangeRequest, mergeRequest, storeRequest } from './wire';

describe('muun wire', () => {
  it('reads the Muuns and the carried ones', () => {
    const payload = Uint8Array.of(0, 1, 0, 7, 0, 0, 0, 0x46, 0, 3, 1, 0x10, 0x0e, 0, 0, 1, 20, 0x46, 0);
    expect(decodeState(payload)).toEqual({
      rows: [{ id: 7, num: 70, level: 3, slot: 1, seconds: 3600 }],
      carried: [{ slot: 20, num: 70 }],
    });
  });

  it('keeps an expired Muun with negative seconds', () => {
    const payload = Uint8Array.of(0, 1, 0, 9, 0, 0, 0, 71, 0, 1, 0, 0xf0, 0xff, 0xff, 0xff, 0);
    expect(decodeState(payload).rows[0].seconds).toBe(-16);
  });

  it('writes the requests', () => {
    expect(Array.from(askState())).toEqual([0]);
    expect(Array.from(equipRequest(2, 265))).toEqual([1, 2, 9, 1, 0, 0]);
    expect(Array.from(storeRequest(30))).toEqual([2, 30]);
    expect(Array.from(exchangeRequest(3))).toEqual([5, 3]);
    expect(EXCHANGES).toHaveLength(6);
    expect(Array.from(evolveRequest(265))).toEqual([4, 9, 1, 0, 0]);
    expect(Array.from(mergeRequest(7, 265))).toEqual([3, 7, 0, 0, 0, 9, 1, 0, 0]);
  });
});
