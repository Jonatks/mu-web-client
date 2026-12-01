# earring

The Season 19 earrings: an earring box of its own, a left and a right slot, the options the worn ones give and the raise from +0 to +15.

```
module.ts   the module (id earring, optional: a world turns it off in server.json modulesOff)
net.ts      wires the state to the server half over the module channel
state.ts    Earrings: the earrings kept, the ones carried, the stones, wear / store / raise
item.ts     an earring number and level as a 12-byte item for the icon and the tooltip
wire.ts     the payloads (the server half is S19Earring.cs in openmu/plugins)
i18n/       the text
```

## How it works
- The earrings are items of group 12 (12/449 to 12/455 left, 12/457 to 12/463 right). One in the inventory is stored from the window;
  the server keeps it in `mu_plugins.earring` with its level and the options it rolled (1 to 3 of its five: Item/Earring/ItemEarring.xml),
  and the hero wears it on its side. The level it asks for is level plus master level.
- The values come from ItemEarringOption.xml; the mastery options (28 to 30) use the FormulaData.xml type 9 formulas of the earring level
  (at +0 they give the numbers of the Webzen guides). Both sides of the same tier give the set bonus (ItemEarringBonus.xml).
- The raise costs Lapidary Stones (13/510) and zen and works with the chance of ItemEarringUpgrade.xml. A failure takes the stones and
  the zen and keeps the level (the data does not say what it loses; provisional).
- The server applies the base attack, the options and the set bonus as stats. The mastery set damage (option 31) and the elemental
  defense do nothing yet.
- Not done yet: the combination of an earring into the next tier, the casting molds and the earring boxes.
