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

    expect(KEYS.length).toBe(2956);
    expect(hashes).toEqual({
      en: '3479a8acd5a12427',
      bg: '96802452b8bd354b',
      zh: '7843017ea96621d2',
      fr: '3f5256a37e7fce2f',
      de: 'f6a53132707d8942',
      it: '8d0beafd2fa9e9eb',
      ja: '19282cad7b02354b',
      ko: '65d7707e3a96c890',
      pl: '8634cb35a5f060fa',
      pt: 'd7ae222e266ed935',
      ro: 'bfb371da35d23a04',
      ru: '4ec06083817cd450',
      es: '03440e54cb025a3c',
      th: '0dfefaf2a7bc62bc',
      vi: '7dc8b2b87232f551',
      ar: 'f352d1b8f287db15',
      bn: '6945aab81d9e09eb',
      ca: '47f28df412b23b2d',
      cs: 'e4ac5d69a4f9f11e',
      el: '156bdcf309c97b57',
      eu: '875c8a4e4d4f102a',
      fa: 'a7f3547e53b2917d',
      fil: '6eea4c78593a0655',
      hi: 'd29f0e47b1827335',
      hu: '139616027b7f9b02',
      id: 'af878a8b5ec35792',
      'sr-Latn': '4d0ff6772f042c29',
      tr: 'dd9ef95da7c26dd6',
      uk: '61ef1b0f3d18f489',
      ur: 'cc1452d39ab2ce10',
      'zh-Hant': '4a2e72ef61e2808f',
    });
  });
});
