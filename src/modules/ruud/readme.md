# ruud

The Season 19 Ruud: the hero's balance (shown under the Zen in the inventory) and the Ruud shop of Priest James.

```
module.ts   the module (id ruud, optional: a world turns it off in server.json modulesOff)
net.ts      wires the state to the server half over the module channel
state.ts    Ruud: balance, products of the hero's class, refresh / loadShop / buy
wire.ts     the payloads (the server half is S19Ruud.cs in openmu/plugins)
i18n/       the text
```

## How it works
- The server keeps the Ruud per character (`mu_plugins.ruud`). It pushes the balance after every change (a Ruud box,
  a buy); the client asks for it when the inventory opens.
- The shop is the S19 `Shop(50)_Ruud_Shop.xml` with the prices of `RuudPrice.xml`, for the hero's class and "All classes".
  The window (`versions/shared/ui/windows/ruud_shop`) opens when the hero talks to Priest James (npc 725).
- The Ruud boxes (items 14/400 and others) add their Ruud when used; the server does it, the client only shows the balance.
