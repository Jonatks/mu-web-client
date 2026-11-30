/**
 * The S19 rules to spend points on the Majestic skill tree (the points: majesticPoints.ts),
 * the same as the plugin's MajesticSkills.cs: the first point costs `req`, each next one 1, up to `max`; a node other
 * nodes link to opens once one of them has `next` points; a branch choice closes once its sibling has points.
 */
import { Session } from '../session';
import { HeroSkills } from './state';
import { masterSkillLevel } from './masterTree';
import type { MajesticTreeNode } from './majesticSkillTree';
import { majesticTreePoints, type PointsOf } from './majesticPoints';

/** What the next point on a node costs; 0 when it is full or takes no points. */
export const majesticTreeCost = (node: MajesticTreeNode, have: number): number =>
  node.max <= 0 || have >= node.max ? 0 : have === 0 ? Math.max(1, node.req) : 1;

type HasSkill = (skill: number, level: number) => boolean;

/** Whether a node is open (see the file comment). */
export function majesticTreeOpen(nodes: MajesticTreeNode[], node: MajesticTreeNode, pointsOf: PointsOf = majesticTreePoints, hasSkill: HasSkill = heroHasSkill): boolean {
  for (const [skill, need] of node.parents) {
    const inTree = nodes.find(n => n.s === node.s && n.skill === skill);
    if (inTree ? pointsOf(inTree.s, inTree.id) < Math.max(1, need) : !hasSkill(skill, need)) return false;
  }
  return linkOpen(nodes, node, pointsOf, 0);
}

function linkOpen(nodes: MajesticTreeNode[], node: MajesticTreeNode, pointsOf: PointsOf, depth: number): boolean {
  const from = nodes.filter(n => n.s === node.s && n.links.includes(node.id));
  if (from.some(b => b.g === 3 && b.links.some(o => o !== node.id && pointsOf(node.s, o) > 0))) return false;
  return from.length === 0 || from.some(n => (n.g === 3 ? depth < 4 && linkOpen(nodes, n, pointsOf, depth + 1) : pointsOf(n.s, n.id) >= Math.max(1, n.next)));
}

function heroHasSkill(skill: number, level: number): boolean {
  return level <= 0 ? HeroSkills.skills.some(s => s.number === skill) : masterSkillLevel(skill) >= level;
}

/** Asks the server to spend on a node (our plugin's C1 06 E7 12 section id). */
export function spendMajesticTree(section: number, id: number): void {
  Session.sendToGS(new DataView(new Uint8Array([0xc1, 6, 0xe7, 0x12, section, id]).buffer));
}

