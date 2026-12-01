import type { Item } from '@/ecs/world';
import { ItemSerializer } from '@/controllers/item_rules/itemSerializer';

/** The Muuns are items of group 15. */
const MUUN_GROUP = 15;

const made = new Map<number, Item>();

/** A Muun as the 12 bytes of a classic item (`ItemSerializer`), so icon and tooltip read it like any other; one per number. */
export function muunItem(num: number): Item {
  const known = made.get(num);
  if (known) return known;
  const c = new Uint8Array(ItemSerializer.NeededSpace);
  c[0] = num & 0xff;
  c[2] = 1;
  c[3] = num & 0x100 ? 0x80 : 0;
  c[5] = MUUN_GROUP << 4;
  c.fill(0xff, 7);
  const item = ItemSerializer.DeserializeItem(c);
  made.set(num, item);
  return item;
}
