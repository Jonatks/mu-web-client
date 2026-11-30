import './style.less';
import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { runInAction } from 'mobx';
import { MuWindows } from '@/controllers/interface/windowManager';
import { MuText } from '@/controllers/interface/components/mu_text';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { s19Art } from '@/controllers/interface/skinS19';
import { uiClick } from '@/controllers/sound/sfx';
import { getBaseClass } from '@/core/types';
import { Hero } from '@/modules/hero';
import {
  MAJESTIC_TREE_NAMES,
  majesticTreeCost,
  majesticTreeNodes,
  majesticTreeOpen,
  majesticTreePoints,
  majesticTreeValue,
  skills,
  spendMajesticTree,
  type MajesticTreeNode,
} from '@/modules/skills';
import { t } from '@/i18n';
import { layoutSection, treeIconIndex } from './layout';

/**
 * The Majestic skill tree of Season 19 (`SkillTree4th.ozg`, rebuilt with its art at 0.7 of its 927x713): one tab per
 * section (a 4th-class skill), its nodes in rows, and the chosen node's values with the button that spends on it.
 * Rules and data: src/modules/skills/majesticTree.ts. See readme.md.
 */
export const MAJESTIC_TREE = 'majestic_tree';
const WINDOW_ID = 'majestic-tree';
const WIDTH = 649;
const HEIGHT = 499;
const TAB = { x: 22, y: 64, width: 118, height: 24, step: 27 };
const AREA = { x: 152, y: 68 };
const CELL = { width: 38, height: 33, stepX: 47, stepY: 50 };
const INFO = { x: 22, y: 392, width: 605, height: 88 };
const ICONS_PER_ROW = 25;
const NAME_COLOR = 'rgb(255, 204, 26)';
const VALUE_COLOR = 'rgb(140, 255, 140)';
const DIM_COLOR = 'rgb(160, 160, 160)';

/** A section's tab text: its rank 1 skill without the trailing "Enhancement Skill". */
const sectionName = (skill: number): string =>
  (MAJESTIC_TREE_NAMES[skill] ?? '?').replace(/\s*(Enhancement|Strengthening|Strengthener)( Skill)?$/i, '').replace(/ DMG Enhancement$/, '');

export const MajesticTreeWindow = observer(() => {
  const open = MuWindows.isOpen(MAJESTIC_TREE);
  const close = () => runInAction(() => MuWindows.setOpen(MAJESTIC_TREE, false));
  const chrome = useWindowChrome(WINDOW_ID, { width: WIDTH, height: HEIGHT, onClose: close });
  const [section, setSection] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  if (!open) return null;

  const nodes = majesticTreeNodes(getBaseClass(Hero.charClass));
  const sections = [...new Set(nodes.map(n => n.s))].sort((a, b) => a - b);
  const current = sections.includes(section) ? section : (sections[0] ?? 0);
  const placed = layoutSection(nodes, current);
  const firstOf = (s: number) => nodes.find(n => n.s === s && n.rank === 1)?.skill ?? 0;
  const spent = nodes.reduce((sum, n) => sum + majesticTreePoints(n.s, n.id), 0);
  const selected = placed.find(p => p.node.id === chosen)?.node;

  return (
    <div
      ref={chrome.ref as React.Ref<HTMLDivElement>}
      role="dialog"
      aria-label={t('majesticTree.title')}
      className="majestic-tree"
      onPointerDown={chrome.onPointerDown}
      style={{ width: WIDTH, height: HEIGHT, backgroundImage: `url(${s19Art('st4_back')})`, ...chrome.style }}
    >
      <MuText face="bold" className="mt-text" color={NAME_COLOR} style={{ left: 34, top: 30 }} text={t('majesticTree.title')} />
      <MuText className="mt-text mt-center" style={{ left: 351, top: 30 }} text={t('majesticTree.level', { level: skills.majesticLevel })} />
      <MuText className="mt-text mt-center" style={{ left: 445, top: 30 }} text={t('majesticTree.points', { points: skills.majesticPoints })} />
      <MuText className="mt-text mt-center" style={{ left: 541, top: 30 }} text={t('majesticTree.spent', { points: spent })} />
      <div className="mt-close" data-no-drag="true" style={{ backgroundImage: `url(${s19Art('close')})` }} onClick={uiClick(close)} />

      {sections.map((s, i) => (
        <div
          key={s}
          className="mt-tab"
          data-no-drag="true"
          style={{
            left: TAB.x,
            top: TAB.y + i * TAB.step,
            width: TAB.width,
            height: TAB.height,
            backgroundImage: `url(${s19Art(s === current ? 'st4_tab_on' : 'st4_tab_off')})`,
          }}
          onClick={uiClick(() => {
            setSection(s);
            setChosen(null);
          })}
        >
          <MuText className="mt-tab-text" color={s === current ? NAME_COLOR : undefined} text={sectionName(firstOf(s))} />
        </div>
      ))}

      {placed.map(({ node, row, col }) => {
        const points = majesticTreePoints(node.s, node.id);
        const isOpen = majesticTreeOpen(nodes, node);
        const left = AREA.x + col * CELL.stepX;
        const top = AREA.y + row * CELL.stepY;
        const icon = treeIconIndex(node.skill, firstOf(node.s));
        return (
          <div key={node.id}>
            {col > 0 && (
              <div
                className="mt-line"
                style={{
                  left: left - (CELL.stepX - CELL.width),
                  top: top + CELL.height / 2 - 1,
                  width: CELL.stepX - CELL.width,
                  backgroundImage: `url(${s19Art(isOpen ? 'st4_line_on' : 'st4_line_off')})`,
                }}
              />
            )}
            <div
              className={node.id === chosen ? 'mt-node chosen' : 'mt-node'}
              data-no-drag="true"
              style={{ left, top, width: CELL.width, height: CELL.height, backgroundImage: `url(${s19Art(frameOf(node, points, isOpen))})` }}
              onClick={uiClick(() => setChosen(node.id))}
            >
              <div
                className="mt-icon"
                style={{
                  backgroundImage: `url(${s19Art(isOpen || points > 0 ? 'st4_icons' : 'st4_icons_off')})`,
                  backgroundPosition: `-${(icon % ICONS_PER_ROW) * 20}px -${Math.floor(icon / ICONS_PER_ROW) * 28}px`,
                }}
              />
              <MuText className="mt-level" color={points >= node.max ? NAME_COLOR : undefined} text={String(points)} />
            </div>
          </div>
        );
      })}

      <div className="mt-info" style={{ left: INFO.x, top: INFO.y, width: INFO.width, height: INFO.height }}>
        {selected ? <NodeInfo nodes={nodes} node={selected} /> : <MuText className="mt-text" color={DIM_COLOR} style={{ left: 8, top: 8 }} text={t('majesticTree.pick')} />}
      </div>
    </div>
  );
});

const NodeInfo = observer(({ nodes, node }: { nodes: MajesticTreeNode[]; node: MajesticTreeNode }) => {
  const points = majesticTreePoints(node.s, node.id);
  const cost = majesticTreeCost(node, points);
  const isOpen = majesticTreeOpen(nodes, node);
  const canSpend = isOpen && cost > 0 && skills.majesticPoints >= cost;
  const now = majesticTreeValue(node.f, points);
  const next = majesticTreeValue(node.f, points + cost);
  const status = !isOpen ? t('majesticTree.closed') : cost === 0 ? t('majesticTree.full') : t('majesticTree.cost', { cost });
  return (
    <>
      <MuText face="bold" className="mt-text" color={NAME_COLOR} style={{ left: 8, top: 6 }} text={MAJESTIC_TREE_NAMES[node.skill] ?? '?'} />
      <MuText className="mt-text" style={{ left: 8, top: 26 }} text={t('majesticTree.levelOf', { points, max: node.max })} />
      <MuText className="mt-text" color={VALUE_COLOR} style={{ left: 8, top: 44 }} text={cost > 0 ? t('majesticTree.valueNext', { now: fmt(now), next: fmt(next) }) : t('majesticTree.value', { now: fmt(now) })} />
      <MuText className="mt-text" color={isOpen ? undefined : DIM_COLOR} style={{ left: 8, top: 62 }} text={status} />
      {node.k === 0 && <MuText className="mt-text" color={DIM_COLOR} style={{ left: 300, top: 26 }} text={t('majesticTree.noEffect')} />}
      <div
        className={canSpend ? 'mt-plus' : 'mt-plus off'}
        data-no-drag="true"
        style={{ backgroundImage: `url(${s19Art(canSpend ? 'st4_plus' : 'st4_plus_off')})` }}
        onClick={canSpend ? uiClick(() => spendMajesticTree(node.s, node.id)) : undefined}
      />
    </>
  );
});

const fmt = (v: number): string => (Number.isInteger(v) ? String(v) : v.toFixed(2));

/** The S19 frame by state: rank 1 purple, upgrade teal, with points orange, open gold, closed grey. */
function frameOf(node: MajesticTreeNode, points: number, isOpen: boolean): string {
  if (points > 0) return 'st4_frame_learned';
  if (!isOpen) return 'st4_frame_closed';
  return node.rank === 1 ? 'st4_frame_rank1' : node.g === 1 ? 'st4_frame_upgrade' : 'st4_frame_open';
}
