import '../gremory_button/style.less';
import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { t } from '@/i18n';
import { MuWindows } from '@/controllers/interface/windowManager';
import { UI_STAGE_HEIGHT, UI_STAGE_WIDTH, useUiViewport } from '@/controllers/interface/components/ui_stage';
import { playUiSound } from '@/controllers/sound/sfx';
import { Muun } from '@/modules/muun';

const WIDTH = 92;
const HEIGHT = 22;
/** Stage position: right under the Gremory Case button. */
const X = UI_STAGE_WIDTH - WIDTH - 4;
const Y = UI_STAGE_HEIGHT / 2 - 40 + 26;

/** The button that opens the Muun inventory (Y is the whisper reply key here). It shows once the server has answered, so a world without the module has none. */
export const MuunButton = observer(() => {
  const { width, height, scale } = useUiViewport();
  const known = Muun.known;
  useEffect(() => {
    if (known) return;
    Muun.refresh();
    const timer = setInterval(() => Muun.refresh(), 4000);
    return () => clearInterval(timer);
  }, [known]);
  if (!known) return null;

  const left = (width - UI_STAGE_WIDTH * scale) / 2 + X * scale;
  const top = (height - UI_STAGE_HEIGHT * scale) / 2 + Y * scale;

  return (
    <button
      type="button"
      className="gremory-button"
      style={{ left, top, width: WIDTH, height: HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left' }}
      onClick={() => {
        MuWindows.setOpen('muun', !MuWindows.isOpen('muun'));
        playUiSound('click');
      }}
    >
      {t('muun.button')}
    </button>
  );
});
