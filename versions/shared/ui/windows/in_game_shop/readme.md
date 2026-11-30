# in_game_shop

The in-game shop (`CNewUIInGameShop`) on the Season 19 plate of `Interface/GFx/IngameShop.ozg` (piece 68, 640x429,
the size of the original's `Ingame_shopback`), so every position is the original's (`NewUIInGameShop.h`): categories
on the left (`IMAGE_IGS_CATEGORY_BTN`), nine packages a page (`IGS_PACKAGE_NAME_POS`, `IMAGE_IGS_VIEWDETAIL_BTN_DISTANCE`),
coins (`TEXT_IGS_CASH_POS`), the storage with its two tabs, pages and Use, and the buy box with the price options
(`CMsgBoxIGSBuySelectItem`). Labels from GlobalText 2883, 3145, 2884, 2951, 2890, 2891 and 229 where the client has them.

- Data and requests: `src/modules/cash_shop`.
- `toggle.ts`: the main frame's shop button opens it once the server sent the script version, else the marketplace.
- Art: pieces `igs_*` from `ops/faseS/ui/export_skin.py`; the script goes with the S19 client data (mu-assets).
