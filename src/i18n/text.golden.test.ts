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

    expect(KEYS.length).toBe(2937);
    expect(hashes).toEqual({
      en: '0c8c9e2a5e5540d0',
      bg: 'b11bd1a7c2b736bf',
      zh: '83d3943e1827675f',
      fr: 'c85511cc28ecf7a8',
      de: 'a10760d0900b1531',
      it: 'e5166454f082a169',
      ja: '9f0662701c0ee90e',
      ko: '029ed514bba78f06',
      pl: 'e2db2b25b043bd29',
      pt: 'bec3d8cdfe917a10',
      ro: 'cd8bc524847d2b17',
      ru: '8964e56694c3abc9',
      es: '61d8eb97dac58756',
      th: '2fd8ce5a05fa51a8',
      vi: '1fbb581bfb49c7f8',
      ar: 'da91d1beaf77e02a',
      bn: '2658339a204f0312',
      ca: 'e7de3a4da5d0dfaa',
      cs: '5cbbc50df9520cb2',
      el: '4bd388f35b1ceac0',
      eu: 'ea5a868c651d2b01',
      fa: 'f4a0dd544ae1ade8',
      fil: '326925f2dc4763c5',
      hi: '54ea8ab7bb8000b9',
      hu: '68203752816125e6',
      id: '2c611e20b4855f45',
      'sr-Latn': 'b0560fbe2eb11534',
      tr: '25c31b15c13a4068',
      uk: '320bbb1c0e015af6',
      ur: '9563e43015843764',
      'zh-Hant': 'e714205ff853c5c7',
    });
  });
});
