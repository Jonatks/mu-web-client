# Fase 2e: el arbol de habilidades Majestic del S19 (Skill/SkillTreeMajestic.xml, FormulaData.xml tipo 3) como codigo
# del plugin y del cliente, iguales entre si.
#   python3 ops/fase2/gen_majestic_tree.py "<Data del servidor S19>" <raiz de mu-web>
# Clases S19 0 a 6 = clases S6 (Number >> 2 en OpenMU). Cada formula se guarda como tabla de valores por punto (1 a su
# tope), asi los dos lados no evaluan texto.
import re, sys

data, root = sys.argv[1], sys.argv[2]
read = lambda p: open(f'{data}/{p}', encoding='utf-8-sig').read()
tree = read('Skill/SkillTreeMajestic.xml')
formulas = dict(re.findall(r'<Data Type="3" ID="(\d+)" Formula="([^"]+)"', read('FormulaData.xml')))
names = dict(re.findall(r'<Skill ID="(\d+)" Name="([^"]+)"', read('Skill/SkillList.xml')))

# Lo que hace cada nodo (bitacora fase 2e; fuente: guia oficial de Webzen "4th Class Skill Tree - Skill Enhance Tree" y
# los textos del cliente S19, skilltooltiptext.bmd): 1 dano fijo de la habilidad de la seccion ("Skill Damage Increase"),
# 2 % del dano del arma, 3 golpes extra ("Damage Count"), 4 objetivos extra de un ataque de area ("Increase Target"),
# 5 area mas grande ("Increase Attack Range", en el XML "Increase Range"), 6 distancia para lanzarla ("Increase Skill
# Range", en el cliente), 8 sin enfriamiento (en el cliente), 9 probabilidad en % de 1 golpe mas ("Additional Damage
# Rate"), 10 % del poder magico del arma (staff rise), 11 % del de maldicion (book rise); 0 todavia sin efecto (la
# salpicadura espera su dano: la guia solo dice "1 Tile"). 3 a 8 cuentan con el nodo completo.
def kind(name, rank):
    if rank == 1 and re.search(r'(Enhancement|Strengthening|Strengthener) Skill$', name) and not re.search(r'Heal|Bless|Increase|Defense', name):
        return 1
    other = {'Increase Skill DMG': 1, 'Weapon DMG Increase': 2, 'Increase Target': 4, 'Increase Range': 5,
             'Increase Skill Range': 6, 'Remove Cooldown Time': 8, 'Increase Additional DMG Rate': 9,
             'Weapon Magic DMG Increase': 10, 'Increase Weapon Curse': 11}
    return 3 if re.fullmatch(r'DMG Count \+\d', name) else other.get(name, 0)

def value(fid, p):
    return round(float(eval(formulas[str(fid)].replace('%d', str(p)).replace('^', '**'))), 3)

classes, tops = {}, {}
for cls, body in re.findall(r'<Info Class="(\d+)">(.*?)</Info>', tree, re.S):
    if int(cls) > 6:
        continue
    nodes = []
    for a in re.findall(r'<Skill ([^>]+)/>', body):
        v = {k: int(x) for k, x in re.findall(r'(\w+)="(-?\d+)"', a)}
        if v['Disable']:
            continue
        links = [v[f'LinkSlot{i}'] for i in range(1, 6) if v[f'LinkSlot{i}'] >= 0]
        parents = [[v[f'ParentSkill{i}'], v[f'ParentSkillPoints{i}']] for i in (1, 2, 3) if v[f'ParentSkill{i}'] >= 0]
        nodes.append(dict(s=v['Section'], id=v['ID'], g=v['UIGroup'], pos=v['PositionTemp'], skill=v['SkillID'], rank=v['Rank'],
                          f=v['FormulaData'], links=links, req=v['ReqPoints'], max=v['MaxPoints'], next=v['ActiveNextPoints'],
                          parents=parents, k=kind(names.get(str(v['SkillID']), ''), v['Rank'])))
        if v['FormulaData'] >= 0:
            tops[v['FormulaData']] = max(tops.get(v['FormulaData'], 0), v['MaxPoints'])
    assert max(n['id'] for n in nodes) < 256 and max(n['s'] for n in nodes) < 16, cls
    classes[int(cls)] = nodes

tables = {fid: [value(fid, p) for p in range(1, top + 1)] for fid, top in sorted(tops.items())}
skills = sorted({n['skill'] for ns in classes.values() for n in ns if n['skill'] >= 0})
num = lambda x: repr(x).rstrip('0').rstrip('.') if isinstance(x, float) else str(x)
arr = lambda xs: '[' + ', '.join(num(x) for x in xs) + ']'

def cs_node(n):
    parents = ', '.join(f'new({a}, {b})' for a, b in n['parents'])
    return (f"new({n['s']}, {n['id']}, {n['g']}, {n['skill']}, {n['rank']}, {n['f']}, {arr(n['links'])}, {n['req']}, {n['max']}, "
            f"{n['next']}, [{parents}], {n['k']})")

def ts_node(n):
    return (f"{{ s: {n['s']}, id: {n['id']}, g: {n['g']}, pos: {n['pos']}, skill: {n['skill']}, rank: {n['rank']}, f: {n['f']}, "
            f"links: {arr(n['links'])}, req: {n['req']}, max: {n['max']}, next: {n['next']}, parents: {arr(arr(p) for p in n['parents']).replace(chr(39), '')}, k: {n['k']} }}")

cs_classes = '\n'.join(f'        [ // {c}\n' + ''.join(f'            {cs_node(n)},\n' for n in ns) + '        ],' for c, ns in sorted(classes.items()))
cs_tables = '\n'.join(f'        [{fid}] = [{", ".join(num(x) + "f" for x in t)}],' for fid, t in tables.items())
open(root + '/openmu/plugins/GameLogic/Majestic/MajesticSkillTree.cs', 'w').write(f"""// <copyright file="MajesticSkillTree.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Majestic;

/// <summary>
/// The Majestic skill tree of Season 19 (Skill/SkillTreeMajestic.xml, FormulaData.xml type 3), made by mu-web-client
/// ops/fase2/gen_majestic_tree.py. A node is found by section and id; its key is section * 256 + id.
/// </summary>
public static class MajesticSkillTree
{{
    /// <summary>The nodes of each class, by OpenMU class number / 4.</summary>
    private static readonly Node[][] Classes =
    [
{cs_classes}
    ];

    /// <summary>The value of each formula at 1 to its top points (index points - 1).</summary>
    private static readonly Dictionary<int, float[]> Tables = new()
    {{
{cs_tables}
    }};

    /// <summary>The nodes of a character class (OpenMU number), or null when it has none.</summary>
    public static Node[]? Of(int classNumber) => classNumber >> 2 is var i && i < Classes.Length ? Classes[i] : null;

    /// <summary>The key of a node.</summary>
    public static int Key(int section, int id) => (section << 8) | id;

    /// <summary>The value of a formula at <paramref name="points"/> points (0 without points or formula).</summary>
    public static float Value(int formula, int points) =>
        points > 0 && Tables.TryGetValue(formula, out var t) ? t[Math.Min(points, t.Length) - 1] : 0;

    /// <summary>A skill (of the tree or the character) a node needs with at least so many points (-1: learned).</summary>
    public sealed record Parent(int Skill, int Points);

    /// <summary>
    /// One node: group 0 active, 1 upgrade, 2 extra, 3 the branch point; rank 1 opens the section, rank 3 is the branch
    /// choice. The first point costs <c>Req</c> (the node starts there), each next one 1, up to <c>Max</c>; the nodes in
    /// <c>Links</c> open once this one has <c>Next</c> points. <c>Kind</c>: 1 flat damage of the section's skill, 2 % of
    /// the weapon's damage, 3 extra hits, 4 extra targets, 5 area radius, 6 cast distance (client), 8 no cooldown (client),
    /// 9 chance in % of one more hit, 10 % of the staff rise, 11 % of the book rise; 0 no effect yet.
    /// </summary>
    public sealed record Node(int Section, int Id, int Group, int Skill, int Rank, int Formula, int[] Links, int Req, int Max, int Next, Parent[] Parents, int Kind)
    {{
        /// <summary>Gets the key.</summary>
        public int Key => MajesticSkillTree.Key(this.Section, this.Id);
    }}
}}
""")

ts_classes = '\n'.join('  [\n' + ''.join(f'    {ts_node(n)},\n' for n in ns) + '  ],' for c, ns in sorted(classes.items()))
ts_tables = '\n'.join(f'  {fid}: {arr(t)},' for fid, t in tables.items())
ts_names = '\n'.join(f"  {s}: {names.get(str(s), '?')!r}," for s in skills)
open(root + '/src/modules/skills/majesticSkillTree.ts', 'w').write(f"""/**
 * The Majestic skill tree of Season 19 (Skill/SkillTreeMajestic.xml, FormulaData.xml type 3), made by
 * ops/fase2/gen_majestic_tree.py, the same as the plugin's MajesticSkillTree.cs. Rules: readme.md.
 */

export interface MajesticTreeNode {{
  /** Section (one 4th-class skill per section), id inside it, UI group (0 active, 1 upgrade, 2 extra, 3 branch point). */
  s: number;
  id: number;
  g: number;
  /** PositionTemp: the S19 slot the node sits on. */
  pos: number;
  skill: number;
  rank: number;
  f: number;
  links: number[];
  req: number;
  max: number;
  next: number;
  /** [skill, points] pairs; -1 points: learned. */
  parents: number[][];
  /** What it does: 1 flat damage of the section's skill, 2 % of the weapon's damage, 3 extra hits, 4 targets, 5 area radius,
   * 6 cast distance, 8 no cooldown, 9 chance in % of one more hit, 10 % of staff rise, 11 % of book rise; 0 nothing yet.
   * 3 to 8 count once the node is full. */
  k: number;
}}

/** The value of each formula at 1 to its top points (index points - 1). */
const TABLES: Record<number, number[]> = {{
{ts_tables}
}};

/** The S19 names (SkillList.xml); the window shows them as they are. */
export const MAJESTIC_TREE_NAMES: Record<number, string> = {{
{ts_names}
}};

/** By OpenMU class number / 4. */
const CLASSES: MajesticTreeNode[][] = [
{ts_classes}
];

export const majesticTreeNodes = (classIndex: number): MajesticTreeNode[] => CLASSES[classIndex] ?? [];
export const majesticTreeKey = (section: number, id: number): number => (section << 8) | id;

/** The value of a formula at `points` points. */
export function majesticTreeValue(formula: number, points: number): number {{
  const t = TABLES[formula];
  return points > 0 && t ? t[Math.min(points, t.length) - 1] : 0;
}}
""")
print('ok', len(classes), 'clases', sum(len(n) for n in classes.values()), 'nodos', len(tables), 'formulas')
