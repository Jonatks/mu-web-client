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

    expect(KEYS.length).toBe(2966);
    expect(hashes).toEqual({
      en: '6522caeeec0732d5',
      bg: '723aec42d8feae5f',
      zh: '6fb175bd82cfd344',
      fr: '471d97c1688e47fa',
      de: '76be2b639a40a986',
      it: '7a05d63569bc8520',
      ja: '6452e4ef94acc2c6',
      ko: '0bc2430ebb18d1da',
      pl: '86d79ad8f8d24904',
      pt: 'c5efbab29d40c6da',
      ro: '1fd98fabbc0c512d',
      ru: 'fd3ff292215116d8',
      es: '62c6f657c1346392',
      th: 'af7b058baee1c91b',
      vi: 'e5544d60f3f10c9a',
      ar: 'c913a52b7c74297d',
      bn: '5c3a526b87666f73',
      ca: 'a3f202ef1b43863f',
      cs: '3f20d8dfa9c244c3',
      el: '110616092d2dc272',
      eu: '276acfafcaa6185a',
      fa: '3b09b80479e65cfb',
      fil: 'd1aba0df2a376964',
      hi: 'f3c7fbf0343a7d3a',
      hu: 'd84d561e3cde7e9e',
      id: '26b9bfbe010a036c',
      'sr-Latn': '3ec8d0f70a3deaee',
      tr: '643c5839e7d0ad6a',
      uk: '75033a877a7f6d6f',
      ur: '5d84764ed57f02f2',
      'zh-Hant': 'a4f1e7d18241f37f',
    });
  });
});
