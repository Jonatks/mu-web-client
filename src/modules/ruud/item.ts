import type { Item } from '@/ecs/world';
import { ItemSerializer } from '@/controllers/item_rules/itemSerializer';
import type { RuudProduct } from './wire';

const made = new Map<string, Item>();

/** A product as the 12 bytes of a classic item (`ItemSerializer`), so icon and tooltip read it like any other; one per product. */
export function productItem(p: Pick<RuudProduct, 'group' | 'num' | 'skill'>): Item {
  const key = `${p.group}/${p.num}/${p.skill}`;
  const known = made.get(key);
  if (known) return known;
  const c = new Uint8Array(ItemSerializer.NeededSpace);
  c[0] = p.num & 0xff;
  c[1] = p.skill ? 0x80 : 0;
  c[2] = 1;
  c[3] = p.num & 0x100 ? 0x80 : 0;
  c[5] = p.group << 4;
  c.fill(0xff, 7);
  const item = ItemSerializer.DeserializeItem(c);
  made.set(key, item);
  return item;
}
