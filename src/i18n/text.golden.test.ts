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

    expect(KEYS.length).toBe(2856);
    expect(hashes).toEqual({
      en: '33c7b67a28c9a03e',
      bg: 'f053f9fad118711e',
      zh: 'c6eff446adbeee87',
      fr: '7d9c2c71c56abc46',
      de: 'a08fb836966ae220',
      it: '2d840434b78ad730',
      ja: '940def681603fceb',
      ko: '87e85098ae92f84f',
      pl: 'efe50680d0909d99',
      pt: 'f5da0712c648e3bb',
      ro: 'b1688fd61e115f8b',
      ru: '493663926ec6d29d',
      es: 'c75e4be7e4382f5e',
      th: 'c50288d028c31f71',
      vi: 'ba2de7ea17976c2a',
      ar: '1a54830440f05c67',
      bn: 'f528f6c56cebf67e',
      ca: '6ebc10694c1adc1b',
      cs: '57ad4fb186b34eae',
      el: '588d2f7ef8120d05',
      eu: '0ee7bfd4ce7ca93e',
      fa: '395865ad8b7c83b0',
      fil: 'cf8ffbd67a5c3d41',
      hi: '505eee9869cdac47',
      hu: '9cb9d3c206b2239d',
      id: '87fe1a69b8c24221',
      'sr-Latn': '6636904db57fde9e',
      tr: '9c059428e4f841b7',
      uk: 'c07cce67129e35d1',
      ur: '858587f7f7137dfd',
      'zh-Hant': '424893358aa99700',
    });
  });
});
