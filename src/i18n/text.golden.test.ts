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

    expect(KEYS.length).toBe(2950);
    expect(hashes).toEqual({
      en: 'e7aeecfc5f13dd6c',
      bg: '7e5942730b85a4f5',
      zh: '89dc56908b083d72',
      fr: '4ea22e7d373a8c80',
      de: '83fef5898ac39547',
      it: 'd69a4252b06c4cdd',
      ja: '0bd4e8dfbcd4f2e2',
      ko: '47e0615c1a63a2e6',
      pl: 'b9df091402f8cd22',
      pt: '44ad1e2072028f4c',
      ro: '02330d51e80b6d4e',
      ru: 'cfdb616a7b7cf91d',
      es: '9cfb0678833cefa5',
      th: '441d965af73329d6',
      vi: '06cbbea7b8a29732',
      ar: '02469641fba3f9ec',
      bn: '33bb22bed215ea58',
      ca: '63a227834a74fa60',
      cs: '7affdf5a08d697e5',
      el: '9b52c0e0bb247c7d',
      eu: '8462eda7a75c3d95',
      fa: '414e2993828613df',
      fil: 'bbda860c6fb392b6',
      hi: '039da9df4255ea6d',
      hu: '08fbb26635d9a9b1',
      id: '1d7849cbf01f67f0',
      'sr-Latn': 'ef330f712127b982',
      tr: 'a7eb4b78d23d47bd',
      uk: '22e73d051e1f9971',
      ur: 'c7c692b7a5b2d8c9',
      'zh-Hant': '99912c089200f260',
    });
  });
});
