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

    expect(KEYS.length).toBe(2797);
    expect(hashes).toEqual({
      en: '19c5c6977110a7d3',
      bg: '9668bc30c3fc478a',
      zh: '733716635ea21924',
      fr: '15a97a61dc6dc4ec',
      de: 'bd6893d910d92e71',
      it: 'bfc74cfe6be29fb9',
      ja: 'b80871eaaa96ef02',
      ko: '2f3b514ea164265b',
      pl: 'b3382401e106bf26',
      pt: 'bc62a38e856ede6b',
      ro: '1ddddab6f3acd23c',
      ru: '9a4fbbb0cd635c54',
      es: 'a5d0f9b516a451b7',
      th: '3a9d29143ddb9e4e',
      vi: '2ddc7061e4d7b4c0',
      ar: 'c44d3dc3773cfd89',
      bn: 'c8d70546fb220336',
      ca: 'a10505d17ed9b2c8',
      cs: 'b24677618fc3c4e1',
      el: '14ecbbc5fafbf03f',
      eu: '5ec21c73202916cc',
      fa: 'fa727f44ad7e369c',
      fil: '1da40e7244a83644',
      hi: 'ef850652c1793f20',
      hu: 'da005ae06f65a510',
      id: '95faae00da82f34f',
      'sr-Latn': 'cd5061caefa56323',
      tr: '5675e32a7f1e8814',
      uk: '8cf2ba51ec01b061',
      ur: '4328624644c844aa',
      'zh-Hant': '837501a872fd4d61',
    });
  });
});
