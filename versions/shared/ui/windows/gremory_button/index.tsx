import './style.less';
import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { t } from '@/i18n';
import { MuWindows } from '@/controllers/interface/windowManager';
import { UI_STAGE_HEIGHT, UI_STAGE_WIDTH, useUiViewport } from '@/controllers/interface/components/ui_stage';
import { playUiSound } from '@/controllers/sound/sfx';
import { Gremory } from '@/modules/gremory';

const WIDTH = 92;
const HEIGHT = 22;
/** Stage position: the right edge, under the minimap column. */
const X = UI_STAGE_WIDTH - WIDTH - 4;
const Y = UI_STAGE_HEIGHT / 2 - 40;

/**
 * The button that opens the Gremory Case, with the number of rewards waiting. It shows once the server has answered
 * (the module is on there) and asks again every minute, because a reward can arrive while the window is shut.
 */
export const GremoryButton = observer(() => {
  const { width, height, scale } = useUiViewport();
  const known = Gremory.known;
  useEffect(() => {
    Gremory.refresh();
    const timer = setInterval(() => Gremory.refresh(), known ? 60000 : 4000);
    return () => clearInterval(timer);
  }, [known]);
  if (!known) return null;

  const left = (width - UI_STAGE_WIDTH * scale) / 2 + X * scale;
  const top = (height - UI_STAGE_HEIGHT * scale) / 2 + Y * scale;
  const count = Gremory.rows.length;

  return (
    <button
      type="button"
      className={`gremory-button${count > 0 ? ' waiting' : ''}`}
      style={{ left, top, width: WIDTH, height: HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left' }}
      onClick={() => {
        MuWindows.setOpen('gremory_case', !MuWindows.isOpen('gremory_case'));
        playUiSound('click');
      }}
    >
      {t('gremory.button')}
      {count > 0 && <span className="gremory-badge">{count}</span>}
    </button>
  );
});
