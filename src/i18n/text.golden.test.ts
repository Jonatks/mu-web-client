import { createHash } from 'crypto';
import { describe, expect, it } from 'vitest';
import { EN_TEXT, i18n, t, type TextKey } from './index';

/**
 * Pins what `t(key)` returns for every key in every language, switching the
 * language through the engine, plus each language's selector metadata. Moving
 * text between files must leave every hash as it is.
 */

const KEYS = (Object.keys(EN_TEXT) as TextKey[]).sort();

function languageHash(code: string): string {
  i18n.setLanguage(code);
  expect(i18n.language).toBe(code);

  const layer = i18n.current;
  const pack = layer.dataPack;
  const hash = createHash('sha256');
  hash.update(
    JSON.stringify([
      layer.name, layer.code, layer.aliases ?? [], layer.label, layer.region, layer.font ?? '',
      pack ? [pack.folder, pack.suffix, pack.encoding ?? '', !!pack.repairs, !!pack.itemNames, !!pack.dialogPages] : null,
    ])
  );
  for (const key of KEYS) hash.update(`${key}\t${t(key)}\t${i18n.translated(key)}\n`);
  return hash.digest('hex').slice(0, 16);
}

describe('text golden', () => {
  it('every key reads the same line in every language', () => {
    const was = i18n.language;
    const hashes = Object.fromEntries(i18n.languages.map(l => [l.code, languageHash(l.code)]));
    i18n.setLanguage(was);

    expect(KEYS.length).toBe(2965);
    expect(hashes).toEqual({
      en: '5846810609dd076b',
      bg: 'a2d558eb16b2a59c',
      zh: '50f9ef16f761aa5f',
      fr: '94229eba0f6b6188',
      de: 'dd198e38a24dba9b',
      it: '9d03309c9f99f202',
      ja: '064087e3e1464277',
      ko: '68910b0e8d88b6b1',
      pl: '325f30795c4cecb7',
      pt: 'd7df414171f80f56',
      ro: '02179d5371967f5c',
      ru: '8fdb05f63365bfaa',
      es: '355651598e3f2855',
      th: '2198d797411c9e7a',
      vi: '606346588043d1be',
      ar: 'd6747284a4e58924',
      bn: '5b1f142be3572522',
      ca: '77e1fbc8e03efbc9',
      cs: '592673f971256f39',
      el: '97523f120ae9e52c',
      eu: '90aa20ec8a28f59e',
      fa: 'eebc1515bbcb2a3b',
      fil: '8cf182e2dc197e00',
      hi: '8ce0578ab6e258de',
      hu: 'f01d96f1586970df',
      id: '71dd3678b097fdfb',
      'sr-Latn': 'f040c2f0db2e9b75',
      tr: 'b8308ce6e9b0b26a',
      uk: '3531248015d889b7',
      ur: 'e7d0105e40e5e558',
      'zh-Hant': 'f10bd09606cedbb4',
    });
  });
});
