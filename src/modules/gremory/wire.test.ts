import { describe, expect, it } from 'vitest';
import { askList, claimRequest, decodeClaim, decodeList, timeLeft } from './wire';

describe('gremory wire', () => {
  it('reads the entries of the list', () => {
    const item = [7, 0, 255, 0, 0, 0xf0, 0, 255, 255, 255, 255, 255];
    const payload = Uint8Array.of(0, 1, 0, 9, 1, 0, 0, 2, 0x10, 0x0e, 0, 0, ...item);
    expect(decodeList(payload)).toEqual([{ id: 265, source: 2, seconds: 3600, item: Uint8Array.from(item) }]);
    expect(Array.from(askList())).toEqual([0]);
  });

  it('writes a claim and reads its answer', () => {
    expect(Array.from(claimRequest(265))).toEqual([1, 9, 1, 0, 0]);
    expect(decodeClaim(Uint8Array.of(1, 1, 9, 1, 0, 0))).toEqual({ result: 1, id: 265 });
  });

  it('prints the time left', () => {
    expect(timeLeft(3600)).toBe('1h 0m');
    expect(timeLeft(90)).toBe('2m');
    expect(timeLeft(432000)).toBe('5d 0h');
    expect(timeLeft(-5)).toBe('0m');
  });
});
