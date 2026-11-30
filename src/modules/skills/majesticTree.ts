/**
 * The hero's points on the Majestic skill tree (our plugin's `MajesticTree`, C2 E7 13) and the S19 rules to spend them,
 * the same as the plugin's MajesticSkills.cs: the first point costs `req`, each next one 1, up to `max`; a node other
 * nodes link to opens once one of them has `next` points; a branch choice closes once its sibling has points.
 */
import { observable, runInAction } from 'mobx';
import { EventBus } from '../../core/eventBus';
import { Session } from '../session';
import { HeroSkills } from './state';
import { masterSkillLevel } from './masterTree';
import { majesticTreeKey, type MajesticTreeNode } from './majesticSkillTree';

const points = observable.map<number, number>();

export const majesticTreePoints = (section: number, id: number): number => points.get(majesticTreeKey(section, id)) ?? 0;

/** What the next point on a node costs; 0 when it is full or takes no points. */
export const majesticTreeCost = (node: MajesticTreeNode, have: number): number =>
  node.max <= 0 || have >= node.max ? 0 : have === 0 ? Math.max(1, node.req) : 1;

type PointsOf = (section: number, id: number) => number;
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

/** Reads a `MajesticTree`: count at 5, then section, id and points from 7. */
export function applyMajesticTree(raw: DataView): void {
  const count = raw.byteLength >= 7 ? raw.getUint16(5, true) : 0;
  runInAction(() => {
    points.clear();
    for (let i = 0; i < count && 9 + i * 3 < raw.byteLength; i++) {
      points.set(majesticTreeKey(raw.getUint8(7 + i * 3), raw.getUint8(8 + i * 3)), raw.getUint8(9 + i * 3));
    }
  });
}

/** Registers the listener; the skills module installs it (module.ts). */
export function installMajesticTree(): void {
  EventBus.on('MajesticTree', packet => applyMajesticTree(packet));
  EventBus.on('CharacterInformation', () => runInAction(() => points.clear()));
}
