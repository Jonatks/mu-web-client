import type { Item } from '@/ecs/world';
import { ItemSerializer } from '@/controllers/item_rules/itemSerializer';

/** The earrings are items of group 12. */
const EARRING_GROUP = 12;

const made = new Map<number, Item>();

/** An earring as the 12 bytes of a classic item (`ItemSerializer`), so icon and tooltip read it like any other; one per number and level. */
export function earringItem(num: number, level = 0): Item {
  const key = num * 16 + level;
  const known = made.get(key);
  if (known) return known;
  const c = new Uint8Array(ItemSerializer.NeededSpace);
  c[0] = num & 0xff;
  c[1] = (level << 3) & 0x78;
  c[2] = 1;
  c[3] = num & 0x100 ? 0x80 : 0;
  c[5] = EARRING_GROUP << 4;
  c.fill(0xff, 7);
  const item = ItemSerializer.DeserializeItem(c);
  made.set(key, item);
  return item;
}
