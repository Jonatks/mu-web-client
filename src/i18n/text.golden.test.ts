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

    expect(KEYS.length).toBe(2798);
    expect(hashes).toEqual({
      en: '88ab751f97a9882c',
      bg: 'e99d60e5e0919b5d',
      zh: '1bd6a94566c45f09',
      fr: 'd9b40f1317a7161b',
      de: '73a2e9e829e4d830',
      it: 'a5cd2d79d4002c02',
      ja: 'e6c63458dabad8b9',
      ko: '09581e25160b4115',
      pl: '06ccceb4ca8592c2',
      pt: 'd84f2d065b0a30cf',
      ro: '651727605b4ac0d3',
      ru: '2200487826fdfbed',
      es: '9d0563439053a966',
      th: 'a3d2212a9b8050ec',
      vi: 'bc44f1f57cbd5341',
      ar: '5677d2fd9deaf8e1',
      bn: '12f079926f7ff4a7',
      ca: 'cee008ad7749ff07',
      cs: '7c48a58363d880ee',
      el: '8566dc4ec6ee31d4',
      eu: '6d6771ecfb6a8b7f',
      fa: 'd7328929d9710acd',
      fil: 'ca7f1d4d685de8e7',
      hi: 'db327c0c2d0d443f',
      hu: 'f29d8e4feae12dd3',
      id: '22ee4fe980a9e8e8',
      'sr-Latn': '6cd7c632a533b732',
      tr: '5d45db28a09367d7',
      uk: 'c52191e0f75871e6',
      ur: 'd7958994e46dd873',
      'zh-Hant': 'e4f34638978c47e9',
    });
  });
});
