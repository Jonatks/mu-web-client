# gremory

The Season 19 Gremory Case: the rewards of the events (Blood Castle, Chaos Castle, Devil Square...) wait there until their time is over, and the hero claims them into the inventory.

```
module.ts   the module (id gremory, optional: a world turns it off in server.json modulesOff)
net.ts      wires the state to the server half over the module channel
state.ts    Gremory: the waiting rows, refresh / claim
wire.ts     the payloads and the time-left text (the server half is S19Gremory.cs in openmu/plugins)
i18n/       the text
```

## How it works
- The server keeps the entries per character (`mu_plugins.gremory`) with the time of `GremoryCase.xml`. The fork's `MiniGameHooks.RewardItem`
  (patch 0009) sends the event rewards there; one the 12 item bytes can't hold (sockets, ancient sets) goes to the inventory as before.
- The button (`versions/shared/ui/windows/gremory_button`) shows once the server answers and counts what waits; it opens the
  window (`gremory_case`). A game master can try it with `/gremory group number [lvl] [ex] [sk] [lu] [opt]`.
- Only the character tab exists: the account tab of the original is fed by the personal store, which is not ported.
