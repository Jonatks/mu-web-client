import { describe, expect, it } from 'vitest';
import { PeriodItemCountPacket, PeriodItemListPacket } from './periodItems';

const frame = (bytes: number[]) => new DataView(new Uint8Array(bytes).buffer);

describe('period item packets', () => {
  it('reads the end of an item off D2 12', () => {
    const p = new PeriodItemListPacket(frame([0xc1, 12, 0xd2, 0x12, 0x40, 0x1a, 0x0c, 0x00, 0x80, 0x51, 0x01, 0x00]));
    expect(p.ItemCode).toBe(13 * 512 + 64);
    expect(p.Slot).toBe(12);
    expect(p.ExpireDate).toBe(0x15180);
  });

  it('reads the count off D2 11', () => {
    expect(new PeriodItemCountPacket(frame([0xc1, 5, 0xd2, 0x11, 3])).Count).toBe(3);
  });

  it('keeps the shape the dispatcher resolves by', () => {
    expect([PeriodItemCountPacket.SubCode, PeriodItemCountPacket.Length]).toEqual([0x11, 5]);
    expect([PeriodItemListPacket.SubCode, PeriodItemListPacket.Length]).toEqual([0x12, 12]);
  });
});
