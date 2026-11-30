import { describe, expect, it } from 'vitest';
import { majesticTreeNodes } from '@/modules/skills/majesticSkillTree';
import { layoutSection, treeIconIndex } from './layout';

const at = (cls: number, s: number) => layoutSection(majesticTreeNodes(cls), s);

describe('Majestic tree layout', () => {
  it('lays out the active chain, the two branches and their upgrades (Dark Wizard, Meteor Strike)', () => {
    const placed = at(0, 0);
    const row = (r: number) => placed.filter(p => p.row === r).map(p => p.node.id);
    expect(row(0)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(row(1)[0]).toBe(11);
    expect(row(2)[0]).toBe(31);
    expect(row(1)).toContain(22);
    expect(row(3)).toContain(51);
    expect(row(4)).toContain(61);
    expect(placed.length).toBe(at(0, 0).length);
    expect(Math.max(...placed.map(p => p.col))).toBeLessThan(10);
  });

  it('lays out the extra section as three chains', () => {
    const placed = at(0, 3);
    expect(placed.filter(p => p.col === 0).map(p => p.node.skill)).toEqual([1125, 1126, 1127]);
    expect(placed.filter(p => p.row === 0).map(p => p.node.id)).toEqual([0, 1, 2, 3, 4]);
  });

  it('places every node of every class once', () => {
    for (let cls = 0; cls < 7; cls++) {
      const nodes = majesticTreeNodes(cls).filter(n => n.skill >= 0);
      const sections = [...new Set(nodes.map(n => n.s))];
      expect(sections.flatMap(s => layoutSection(nodes, s)).length).toBe(nodes.length);
    }
  });

  it('takes an icon from the sheet or from the section skill', () => {
    expect(treeIconIndex(1075, 1075)).toBe(75);
    expect(treeIconIndex(1196, 1125)).toBe(125);
  });
});
