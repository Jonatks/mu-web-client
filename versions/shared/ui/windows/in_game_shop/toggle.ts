import { runInAction, when } from 'mobx';
import { t } from '@/i18n';
import { Social } from '@/modules/social/social';
import { ChatLineType } from '@/modules/chat/chat';
import { MuWindows } from '@/controllers/interface/windowManager';
import { CashShop, setShopOpen } from '@/modules/cash_shop';

/**
 * The main frame's shop button (`m_BtnCShop`, NewUIMainFrameWindow.cpp): opens the in-game shop once the server has
 * sent its script version, else returns false so the caller keeps its old use. The server answers the opening
 * (safezone, standing still); the window shows on its yes.
 */
export function toggleInGameShop(): boolean {
  if (!CashShop.ready) return false;
  const open = !MuWindows.isOpen('in_game_shop');
  runInAction(() => {
    MuWindows.setOpen('in_game_shop', open);
    CashShop.refused = false;
  });
  setShopOpen(open);
  // A refusal (outside a safezone, moving, trading) closes it again with a line in the chat.
  if (open) {
    void when(() => CashShop.open || CashShop.refused, { timeout: 5000 }).then(() => {
      if (!CashShop.refused) return;
      runInAction(() => MuWindows.setOpen('in_game_shop', false));
      Social.addChatLine('', t('igs.refused'), ChatLineType.System);
    }, () => runInAction(() => MuWindows.setOpen('in_game_shop', false)));
  }
  return true;
}
