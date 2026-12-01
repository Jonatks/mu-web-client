# muun

The Season 19 Muun: a Muun inventory of its own, a main and a sub slot, and the options the equipped ones give.

```
module.ts   the module (id muun, optional: a world turns it off in server.json modulesOff)
net.ts      wires the state to the server half over the module channel
state.ts    Muun: the Muuns kept, the ones carried, equip / store
item.ts     a Muun number as a 12-byte item for the icon and the tooltip
wire.ts     the payloads (the server half is S19Muun.cs in openmu/plugins)
i18n/       the text
```

## How it works
- The Muuns are items of group 15 (the S19 group 16 does not fit the S6 protocol: ops/faseS/s19_remap.json). A Muun in the inventory is
  stored from the window; the server keeps it in `mu_plugins.muun` with 30 days of life (MuunList.xml) and the hero equips it in the main or sub slot.
- The server applies the option of each equipped Muun (MuunOption.xml, by level, weekday, hour and character level) as stats: defense,
  attack, max attack, critical, excellent and skill power. The attack skill, elemental, repair, zen and play time options do nothing yet.
- Level up: the window's Level up button spends a level 1, unequipped copy of the picked Muun to raise it one level (always, up to rank + 1; payload 3). Evolution, the Energy Converter and Monica's exchange are not built: the files lack the stones per Muun, the converter's maximum and the evolution rate.
- The window (`versions/shared/ui/windows/muun`) opens with the button under the Gremory Case one (`muun_button`).
- Not done yet: the Muun beside the hero, leveling, evolution, the energy converter and Monica's exchange.
