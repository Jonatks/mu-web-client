# majestic_tree

The Majestic skill tree of Season 19 (`Interface/GFx/SkillTree4th.ozg`), rebuilt with its art: the plate, the section
tabs, the node frames, the links and the `+` button come from the S19 GFx (`ops/faseS/ui/export_skin.py`, pieces
`st4_*` in `game-assets/ui-s19`), the icons from `Interface/4th_Skill_Icon.OZJ`.

- Data and rules: `src/modules/skills/majesticSkillTree.ts` (made by `ops/fase2/gen_majestic_tree.py`) and
  `src/modules/skills/majesticTree.ts`, the same as the plugin's `MajesticSkillTree.cs` and `MajesticSkills.cs`.
- Layout (`layout.ts`): the S19 places nodes with ActionScript we do not run, so the rows follow the data: the active
  chain (rank 1 and 2), one row per branch choice (rank 3 and its rank 4 nodes), then each branch's upgrade nodes; the
  extra section (Poison Storm, Frozen Slayer, Bloodying Hit) is one row per chain.
- Icons: cell = skill number - 1000 on the sheet where it has art, else the section skill's (provisional, see
  `ops/plan/bitacora.md`).
- Tapping a node shows its level, value and cost below; the `+` spends (C1 06 E7 12 section id). Opened from the
  master tree's Majestic line and from the phone's command menu.
