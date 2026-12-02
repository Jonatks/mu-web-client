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

    expect(KEYS.length).toBe(2961);
    expect(hashes).toEqual({
      en: 'e60767d11ad0ce2b',
      bg: 'cdf7b7640fa10489',
      zh: '33bf00c7c57ca872',
      fr: '4193419f25403542',
      de: 'e8c94c067d70bb8c',
      it: 'cc66adf8169f31d7',
      ja: '18a7c07ce18f821a',
      ko: '4f14d8833006484c',
      pl: '1b18880747f6395b',
      pt: '3a304a4d66bde4fb',
      ro: '13de32479d9c99a3',
      ru: 'abb40159a5f84eeb',
      es: 'd5f5ec0db0455774',
      th: 'b93719065657cafa',
      vi: '1f34a9e2203c7719',
      ar: '4d9331d7d5d015dc',
      bn: '4b4a848375976f01',
      ca: 'd0e465f00abd6546',
      cs: 'd95327d47ad07af2',
      el: '49b9ab47c84b3ef1',
      eu: '94ad2eade5f39492',
      fa: 'aeef3ac619580181',
      fil: 'ae7f0f6384909e55',
      hi: 'ab64622410202759',
      hu: 'aa30d48844aca682',
      id: '29463a5cb3a79f70',
      'sr-Latn': 'aae48fbc6c901d21',
      tr: 'bc8abff2677bfcdc',
      uk: '27b8308251a61cbe',
      ur: '142b8bf7a346a806',
      'zh-Hant': '358d934a47fa2ecb',
    });
  });
});
