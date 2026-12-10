import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

// Skills first: they keep the app import cycle in order (versions/shared/skills/readme.md).
await import('@versions/shared/skills/skillVisuals');
const { Bag } = await import('./state');
const { Hero } = await import('../hero');
const { Session } = await import('../session');
const { StorageKind } = await import('./itemStorage');
const { InventoryConstants } = await import('../../core/inventoryConstants');

describe('taking a worn piece off', () => {
  it('moves it from its worn slot to the first free square of the bag', () => {
    Session.isOffline = true;
    const axe = { group: 0, index: 0, level: 0 } as never;
    Hero.items[1] = axe;
    Bag.autoMoveItem(StorageKind.Inventory, 1, StorageKind.Inventory);
    expect(Hero.items[1]).toBeNull();
    expect(Hero.items[InventoryConstants.LastEquippableItemSlotIndex + 1]).toStrictEqual(axe);
  });
});
