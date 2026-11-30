# cash_shop

The in-game shop (S19 "In-Game Shop", original `CNewUIInGameShop` and `GameShop/ShopListManager`).

- The catalog is the client's script `Data/InGameShopScript/<zone>.<year>.<id>/` (`IBSCategory.txt`, `IBSPackage.txt`,
  `IBSProduct.txt`, CP949), read when the server sends its version (`D2 0C`). `script.ts` keeps the original field order;
  the Season 19 package line has 25 fields (no `CashType` at the end), so its packages are bought with WCoin (C), 508.
- The server is OpenMU's cash shop (`D2` group; its docs/CashShop.md): opening only in a safezone, coins (`D2 01`),
  storage pages of 9 (`D2 05`, `06`, `0D`, `0E`), buy (`D2 03`) and use (`D2 0B`). A package with one price option is
  bought with price sequence 0.
- The window is `versions/shared/ui/windows/in_game_shop`.
