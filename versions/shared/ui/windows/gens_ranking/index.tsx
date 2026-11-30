import './style.less';
import { runInAction } from 'mobx';
import { observer } from 'mobx-react-lite';
import { globalText } from '@/controllers/assets/mu/globalTextFile';
import { MuWindows } from '@/controllers/interface';
import { MuButton } from '@/controllers/interface/components/mu_button';
import { MuSpriteFrame } from '@/controllers/interface/components/mu_sprite';
import { MuItemWindow, MuTableFrame } from '@/controllers/interface/components/mu_window';
import { MuText } from '@/controllers/interface/components/mu_text';
import { useEventBus } from '@/controllers/interface/hooks';
import { isKey } from '@/controllers/interface/keyBindings';
import { playUiSound, uiClick } from '@/controllers/sound/sfx';
import { Gens } from '@/modules/social/gens';
import { Social } from '@/modules/social/social';
import { ChatLineType } from '@/modules/chat/chat';

/**
 * `CNewUIGensRanking` (NewUIGensRanking.cpp): the own gens, title, place in the ranking and contribution, in the
 * inventory-style frame. Opened from the window menu's sixth row or B, only for a gens member (`SetGensInfo`: a
 * player outside both gets GlobalText 3094 in the chat); opening asks the server for the numbers (F8 0B).
 */
export const GENS_WINDOW = 'gens_ranking';

/** `GENSRANKING_WIDTH`, the frame's 190: the title and the right-aligned numbers use it. */
const WIDTH = 190;
/** `RenderMark`: the 50x69 mark centred in the 85x88 left half of `newui_gens_rankback` at (13, 60). */
const RANK_BACK = { x: 13, y: 60, width: 170, height: 88 };
const MARK = { x: 13 + (85 - 50) / 2, y: 60 + (88 - 69) / 2, width: 50, height: 69 };
/** `TITLENAME_END`: titles 1 (highest) to 14; the mark sheet holds them five to a row, the 14th first. */
const TITLES = 14;
const TEXT_BOX = { x: 13, y: 60 + 88 + 3, width: 170, height: 21 };
const YELLOW = 'rgb(230, 230, 0)';
const GOLD = 'rgb(246, 209, 73)';

/** GlobalText 3104 splits on '#' into the fourteen titles (`SetTitleName`); out of range is the last. */
export function gensTitle(rank: number, text: (id: number) => string = globalText): string {
  const titles = text(3104).split('#');
  const i = rank >= 1 && rank <= TITLES ? rank - 1 : TITLES - 1;
  return (titles[i] ?? '').trim();
}

/** `GetImageIndex`: the crop of `Gens_mark_*_new` for a title. */
export function markCrop(rank: number): { x: number; y: number } {
  const index = TITLES - (rank >= 1 && rank <= TITLES ? rank : TITLES);
  return { x: (index % 5) * MARK.width, y: Math.floor(index / 5) * MARK.height };
}

/** The menu row and B: open only for a member (`SetGensInfo`), else the chat line. */
export function toggleGensWindow(): boolean {
  if (!Gens.faction) {
    Social.addChatLine('', globalText(3094), ChatLineType.System);
    return false;
  }
  runInAction(() => MuWindows.setOpen(GENS_WINDOW, !MuWindows.isOpen(GENS_WINDOW)));
  if (MuWindows.isOpen(GENS_WINDOW)) Gens.request();
  return true;
}

export const GensRankingWindow = observer(() => {
  useEventBus('keyPressed', key => {
    if (!isKey('gens', key)) return;
    if (toggleGensWindow()) playUiSound('click');
  });
  const open = MuWindows.isOpen(GENS_WINDOW);
  if (!open) return null;
  const close = () => runInAction(() => MuWindows.setOpen(GENS_WINDOW, false));
  const team = Gens.faction === 1 ? globalText(3092) : globalText(3093);
  const crop = markCrop(Gens.rank);
  // `GlobalText[3097]` with the points, split on '#' into lines 15 apart (`DivideStringByPixel`).
  const next = Gens.nextContribution > 0 ? globalText(3097).replace('%d', String(Gens.nextContribution)).split('#') : [];
  const y = 15;

  return (
    <MuItemWindow id={GENS_WINDOW} className="gens-window" column={1} label={globalText(3090)} onClose={close}>
      <MuSpriteFrame file="newui_gens_rankback.OZT" width={RANK_BACK.width} height={RANK_BACK.height} style={{ position: 'absolute', left: RANK_BACK.x, top: RANK_BACK.y }} />
      <MuSpriteFrame
        file={Gens.faction === 1 ? 'Gens_mark_D_new.OZT' : 'Gens_mark_V_new.OZT'}
        x={crop.x}
        y={crop.y}
        width={MARK.width}
        height={MARK.height}
        style={{ position: 'absolute', left: MARK.x, top: MARK.y }}
      />
      {[0, 1].map(i => (
        <MuSpriteFrame
          key={i}
          file="newui_cha_textbox02.OZT"
          width={TEXT_BOX.width}
          height={TEXT_BOX.height}
          style={{ position: 'absolute', left: TEXT_BOX.x, top: TEXT_BOX.y + i * (TEXT_BOX.height + 3) }}
        />
      ))}
      <MuTableFrame left={13} top={250} width={168} height={140} />

      <MuText face="bold" align="center" className="gens-text" style={{ left: 0, top: y, width: WIDTH }} text={globalText(3090)} />
      <MuText face="bold" color={GOLD} className="gens-text" style={{ left: 102, top: y + 75 }} text={globalText(3091)} />
      <MuText className="gens-text" style={{ left: 102, top: y + 95 }} text={team} />
      <MuText className="gens-text" style={{ left: 100, top: y + 119 }} text={globalText(3095)} />
      <MuText align="center" className="gens-text" style={{ left: 66, top: y + 133, width: WIDTH - 82 }} text={gensTitle(Gens.rank)} />

      <MuText face="bold" align="center" color={YELLOW} className="gens-text" style={{ left: 13, top: y + 142, width: 74 }} text={globalText(3098)} />
      <MuText align="right" className="gens-text" style={{ left: 0, top: y + 142, width: WIDTH - 20 }} text={globalText(3099).replace('%s', Gens.rankingPosition > 0 ? String(Gens.rankingPosition) : '-')} />
      <MuText face="bold" align="center" color={YELLOW} className="gens-text" style={{ left: 13, top: y + 165, width: 74 }} text={globalText(3096)} />
      <MuText align="right" className="gens-text" style={{ left: 0, top: y + 165, width: WIDTH - 20 }} text={String(Gens.contribution)} />
      {next.map((line, j) => (
        <MuText key={j} className="gens-text" style={{ left: 20, top: y + 185 + j * 15 }} text={line} />
      ))}

      <MuText face="bold" align="center" color={YELLOW} className="gens-text" style={{ left: 13, top: y + 243, width: 58 }} text={globalText(3100)} />
      <div className="gens-info" data-no-drag="true">
        {[3101, 3102].map(id => (
          <p key={id}>{globalText(id).split('#').join('\n')}</p>
        ))}
      </div>

      <div className="head-close" data-no-drag="true" style={{ left: 169, top: 7, width: 13, height: 12 }} onClick={uiClick(close)} />
      <div data-no-drag="true" style={{ position: 'absolute', left: 13, top: 392 }}>
        <MuButton file="newui_exit_00.OZT" width={36} height={29} frames={{ up: 0, down: 1 }} onClick={close} />
      </div>
    </MuItemWindow>
  );
});
