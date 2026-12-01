/**
 * D2 11 and D2 12 - when the items that expire end (`PMSG_PERIODITEMEX_ITEMCOUNT` and `PMSG_PERIODITEMEX_ITEMLIST`,
 * WSclient.h; `ReceivePeriodItemListCount` and `ReceivePeriodItemList`, WSclient.cpp). OpenMU's packet definitions have
 * neither, so they are hand-written like the map-server move. The plugin CashShopPeriodItems sends them: the count, then
 * one entry per item, all little endian.
 */
export class PeriodItemCountPacket {
  buffer!: DataView;
  static readonly Name = 'PeriodItemCount';
  static readonly HeaderType = 'C1HeaderWithSubCode';
  static readonly HeaderCode = 0xc1;
  static readonly Direction = 'ServerToClient';
  static readonly SentWhen = 'The player entered the world with items that expire, or one was delivered.';
  static readonly CausedReaction = 'None: the original client reads the count and ignores it.';
  static readonly Length = 5;
  static readonly LengthSize = 1;
  static readonly DataOffset = 2;
  static readonly Code = 0xd2;
  static readonly SubCode = 0x11;

  constructor(buffer?: DataView) {
    if (buffer) this.buffer = buffer;
  }

  get Count() {
    return this.buffer.getUint8(4);
  }
}

export class PeriodItemListPacket {
  buffer!: DataView;
  static readonly Name = 'PeriodItemList';
  static readonly HeaderType = 'C1HeaderWithSubCode';
  static readonly HeaderCode = 0xc1;
  static readonly Direction = 'ServerToClient';
  static readonly SentWhen = 'After the count: once per item that expires.';
  static readonly CausedReaction = 'The item at the slot keeps its end, which its tooltip shows.';
  static readonly Length = 12;
  static readonly LengthSize = 1;
  static readonly DataOffset = 2;
  static readonly Code = 0xd2;
  static readonly SubCode = 0x12;

  constructor(buffer?: DataView) {
    if (buffer) this.buffer = buffer;
  }

  /** The item's code: group * 512 + number. */
  get ItemCode() {
    return this.buffer.getUint16(4, true);
  }

  /** The inventory slot (wire numbering: 0-11 worn, then the bag). */
  get Slot() {
    return this.buffer.getUint16(6, true);
  }

  /** The end, in Unix seconds. */
  get ExpireDate() {
    return this.buffer.getInt32(8, true);
  }
}
