import type { MajesticTreeNode } from '@/modules/skills';

/**
 * Where each node of one section sits (rows of the tree area; see readme.md). The S19 places them by ActionScript we
 * do not run, so the rows follow the data: the active chain (rank 1 and 2), one row per branch choice (rank 3 and the
 * rank 4 nodes under it), then the upgrade nodes of each branch. The extra section (group 2) is one row per chain.
 */
export interface PlacedNode {
  node: MajesticTreeNode;
  row: number;
  col: number;
}

export function layoutSection(all: MajesticTreeNode[], section: number): PlacedNode[] {
  const nodes = all.filter(n => n.s === section && n.skill >= 0).sort((a, b) => a.pos - b.pos);
  const byId = new Map(nodes.map(n => [n.id, n]));
  const rows: MajesticTreeNode[][] = [];

  if (nodes.some(n => n.g === 2)) {
    // Chains: each rank 1 node and what its links lead to.
    for (const start of nodes.filter(n => n.rank === 1)) {
      const row: MajesticTreeNode[] = [];
      for (let n: MajesticTreeNode | undefined = start; n && !row.includes(n); n = byId.get(n.links[0])) row.push(n);
      rows.push(row);
    }
  } else {
    rows.push(nodes.filter(n => n.g === 0 && n.rank <= 2));
    const branches = nodes.filter(n => n.rank === 3);
    const branchOf = new Map<MajesticTreeNode, number>();
    branches.forEach((b, i) => branchOf.set(b, i));
    // A node belongs to the branch of its first tree parent or of the node linking to it, found by repeating.
    for (let changed = true; changed; ) {
      changed = false;
      for (const n of nodes) {
        if (branchOf.has(n) || n.rank <= 2) continue;
        const from = n.parents.map(([skill]) => nodes.find(p => p.skill === skill)).concat(nodes.filter(p => p.links.includes(n.id)));
        const branch = from.map(p => p && branchOf.get(p)).find(i => i !== undefined);
        if (branch !== undefined) {
          branchOf.set(n, branch);
          changed = true;
        }
      }
    }
    for (const group of [0, 1]) {
      branches.forEach((_, i) => {
        // The branch choice (rank 3, S19 slot 37) leads its row.
        const row = nodes.filter(n => n.g === group && n.rank >= 3 && branchOf.get(n) === i).sort((a, b) => a.rank - b.rank);
        if (row.length) rows.push(row);
      });
    }
  }

  return rows.flatMap((row, r) => row.map((node, col) => ({ node, row: r, col })));
}

/** The 4th_Skill_Icon cell of a node (25 a row): its number past 1000 where the sheet has one, else `fallback`'s. */
export function treeIconIndex(skill: number, fallback: number): number {
  const i = skill - 1000;
  return (i >= 0 && i < 196) || (i >= 222 && i < 254) ? i : fallback - 1000;
}
