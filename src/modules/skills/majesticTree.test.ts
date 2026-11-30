import { describe, expect, it, vi } from 'vitest';

vi.mock('../session', () => ({ Session: { sendToGS: vi.fn() } }));
const { majesticTreeNodes } = await import('./majesticSkillTree');
const { majesticTreeCost, majesticTreeOpen } = await import('./majesticTree');
const { applyMajesticTree, majesticTreePoints, majesticBonusOf } = await import('./majesticPoints');

// Dark Wizard, section 0 (Meteor Strike): 0 opens it, 1 follows 0 at 10 points, 11 and 31 are the branch choice.
const dw = majesticTreeNodes(0);
const node = (s: number, id: number) => dw.find(n => n.s === s && n.id === id) ?? dw[0];
const open = (s: number, id: number, have: Record<number, number>, learned = true) =>
  majesticTreeOpen(dw, node(s, id), (_s, i) => have[i] ?? 0, () => learned);

describe('Majestic skill tree rules', () => {
  it('opens a section with its 4th-class skill', () => {
    expect(open(0, 0, {})).toBe(true);
    expect(open(0, 0, {}, false)).toBe(false);
  });

  it('opens a linked node at the next points of the one before', () => {
    expect(open(0, 1, { 0: 9 })).toBe(false);
    expect(open(0, 1, { 0: 10 })).toBe(true);
  });

  it('closes a branch once its sibling has points', () => {
    expect(open(0, 11, { 0: 10 })).toBe(true);
    expect(open(0, 11, { 0: 10, 31: 1 })).toBe(false);
  });

  it('opens a rank 4 node through its tree parent', () => {
    expect(open(0, 12, { 0: 10, 11: 9 })).toBe(false);
    expect(open(0, 12, { 0: 10, 11: 10 })).toBe(true);
  });

  it('charges req for the first point, then one, none when full', () => {
    expect(majesticTreeCost(node(0, 1), 0)).toBe(15);
    expect(majesticTreeCost(node(0, 1), 15)).toBe(0);
    expect(majesticTreeCost(node(0, 0), 0)).toBe(1);
    expect(majesticTreeCost(node(0, 0), 5)).toBe(1);
  });

  it('reads the MajesticTree packet', () => {
    const raw = new DataView(new Uint8Array([0xc2, 0, 10, 0xe7, 0x13, 1, 0, 0, 1, 15]).buffer);
    applyMajesticTree(raw);
    expect(majesticTreePoints(0, 1)).toBe(15);
  });
});

describe('Majestic client bonuses', () => {
  it('adds cast distance and takes the cooldown off only with the node full', async () => {
    const at = (s: number, id: number, points: number) => (ns: number, nid: number) => (ns === s && nid === id ? points : 0);
    // Dark Knight, Blow section (master skill 339): "Increase Skill Range" (cast distance) is node 3; node 4,
    // "Increase Range", is the area and the server's.
    const dk = majesticTreeNodes(1);
    expect(majesticBonusOf(339, dk, at(0, 3, 10)).range).toBe(1);
    expect(majesticBonusOf(339, dk, at(0, 3, 9)).range).toBe(0);
    expect(majesticBonusOf(339, dk, at(0, 4, 10)).range).toBe(0);
    // Dark Wizard, Meteor Storm section (725): "Remove Cooldown Time" is node 3; Meteor Strike (724) keeps its delay.
    expect(majesticBonusOf(725, dw, at(2, 3, 10)).noCooldown).toBe(true);
    expect(majesticBonusOf(724, dw, at(2, 3, 10)).noCooldown).toBe(false);
  });
});
