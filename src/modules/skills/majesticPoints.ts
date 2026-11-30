/**
 * The hero's points on the Majestic skill tree (our plugin's `MajesticTree`, C2 E7 13) and what the client itself does
 * with them (kinds 6 and 8: cast distance, no cooldown). Apart from the rules (majesticTree.ts), which read the master
 * tree, so the cooldowns can ask without an import cycle.
 */
import { observable, runInAction } from 'mobx';
import { EventBus } from '../../core/eventBus';
import { majesticTreeKey, majesticTreeNodes, majesticTreeValue, type MajesticTreeNode } from './majesticSkillTree';
import { Hero } from '@/modules/hero';
import { getBaseClass } from '@/core/types';
import { masterBase } from '@/controllers/combat';

const points = observable.map<number, number>();

export const majesticTreePoints = (section: number, id: number): number => points.get(majesticTreeKey(section, id)) ?? 0;

export type PointsOf = (section: number, id: number) => number;

/** What the client does for a skill (node kinds 6 and 8, full): tiles added to its cast distance, and no cooldown. */
export interface MajesticClientBonus {
  range: number;
  noCooldown: boolean;
}

/** The hero's bonuses by skill, kept until the points or the class change (the cast system asks every frame). */
const bonusCache = new Map<number, MajesticClientBonus>();
let bonusClass = -1;

/** The hero's client-side bonus of a skill (cached). */
export function majesticClientBonus(skill: number): MajesticClientBonus {
  const cls = getBaseClass(Hero.charClass);
  if (cls !== bonusClass) {
    bonusCache.clear();
    bonusClass = cls;
  }
  let bonus = bonusCache.get(skill);
  if (!bonus) bonusCache.set(skill, (bonus = majesticBonusOf(skill, majesticTreeNodes(cls))));
  return bonus;
}

/** The client-side bonus of a skill: from the section whose skill is it or its master base (as the plugin's). */
export function majesticBonusOf(skill: number, nodes: MajesticTreeNode[], pointsOf: PointsOf = majesticTreePoints): MajesticClientBonus {
  const bonus = { range: 0, noCooldown: false };
  for (const node of nodes) {
    if ((node.k !== 6 && node.k !== 8) || pointsOf(node.s, node.id) < node.max) continue;
    const first = nodes.find(n => n.s === node.s && n.rank === 1);
    const base = first ? (first.parents[0]?.[0] ?? first.skill) : -1;
    if (base !== skill && masterBase(skill) !== masterBase(base)) continue;
    if (node.k === 6) bonus.range += Math.round(majesticTreeValue(node.f, node.max));
    else bonus.noCooldown = true;
  }
  return bonus;
}

/** Reads a `MajesticTree`: count at 5, then section, id and points from 7. */
export function applyMajesticTree(raw: DataView): void {
  const count = raw.byteLength >= 7 ? raw.getUint16(5, true) : 0;
  bonusCache.clear();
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
  EventBus.on('CharacterInformation', () => {
    bonusCache.clear();
    runInAction(() => points.clear());
  });
}
