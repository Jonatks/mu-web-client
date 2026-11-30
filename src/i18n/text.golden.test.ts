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

    expect(KEYS.length).toBe(2815);
    expect(hashes).toEqual({
      en: '3b56a90e2e83a4b0',
      bg: 'add6fdb0bf6e3c79',
      zh: '3af9aa06c467e7b3',
      fr: '5115f5a132ae4294',
      de: '3eb5ff10fcc47cff',
      it: '6e056ccf34a37178',
      ja: 'df0f01678d0320d6',
      ko: '00864fa950ab73ef',
      pl: '21d5a1c5a932dbdf',
      pt: '29b4c670cca1056b',
      ro: '1a5ba68dd6ec179c',
      ru: '97ef0a1061e48475',
      es: '00ac1df021134ee9',
      th: '8f86f77924a35379',
      vi: '6968da183ed8d803',
      ar: '1ce5d8308f443a94',
      bn: '86e3cd0949576790',
      ca: 'f376a9b2063d62c6',
      cs: '295e46bcf50cbf99',
      el: '6cbd7bf545e8261a',
      eu: 'e580e1d1d9f4808c',
      fa: '5f0d7a336b9a6873',
      fil: '8cf02ee42c157d3a',
      hi: 'efb43d28558e8beb',
      hu: '51503f20ccbe2b9c',
      id: 'b242d52564f64181',
      'sr-Latn': '576e3976596f98a4',
      tr: '4d5342a58b35ea59',
      uk: '370f48d12acde35a',
      ur: 'ab5d4760d6a5c89f',
      'zh-Hant': '49885322051f16e3',
    });
  });
});
