# pentagram

The Season 19 pentagram: the pentagram slot, the errtels in it and the elemental damage and defense they give.

```
module.ts   the module (id pentagram, optional: a world turns it off in server.json modulesOff)
net.ts      wires the state to the server half over the module channel
state.ts    Pentagrams: the pentagrams and errtels kept, the ones carried, wear / store / insert / take out
wire.ts     the payloads (the server half is S19Pentagram.cs in openmu/plugins)
i18n/       the text
```

## How it works
- Pentagrams (12/200 to 12/218, 306 to 308, 500, 503) and errtels (12/221 to 12/261, 505 to 508) are items of group 12. One in the
  inventory is stored from the window; the server keeps it in `mu_plugins.pentagram` or `mu_plugins.errtel`. One pentagram is worn (it
  asks for level plus master level) and holds one errtel of each kind: Anger, Blessing, Integrity and Divinity. The Radiance slot is locked.
- The worn pentagram and its errtels give their elemental damage as attack and their elemental defense as defense (ItemList.xml).
- Provisional: every pentagram has the four slots (the guides say drops have 1 to 4), and the elemental damage counts as plain attack.
- Not done yet: the elements of the monsters and the advantage between elements, the pentagram options (PentagramOption.xml, which need
  the errtel rank and level), the rank and level raise and the removal at Adniel, and the Radiance expansion.
