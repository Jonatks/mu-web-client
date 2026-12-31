import { readFileSync } from 'node:fs';
// @ts-expect-error: less ships no types
import less from 'less';
import { expect, test } from 'vitest';

// The unframed log is an invisible 422x150 box over the world: an NPC under it could not be clicked.
test('the unframed log lets the clicks through and keeps its rows', async () => {
  const source = readFileSync('versions/shared/ui/hud/chat/style.less', 'utf8')
    .replace(/@import[^;]*;/, '.mu-font() {}');
  const { css } = await less.render(source);
  const rule = (selector: string) => css.replace(/\s+/g, ' ').split('} ').find((r: string) => r.startsWith(selector)) ?? '';
  const log = 'html:not(.mu-mobile) .chat-log:not(.framed)';
  expect(rule(`${log} {`)).toContain('pointer-events: none');
  expect(rule(`${log} .chat-line,`)).toContain('.chat-log-latest { pointer-events: auto');
});
