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

    expect(KEYS.length).toBe(2902);
    expect(hashes).toEqual({
      en: '7ebe39b956c75e03',
      bg: '8087b9068fe66cda',
      zh: '0ecf0b4438487f4d',
      fr: 'c0bde82cab4dc81c',
      de: '53e9cdfeec4b3707',
      it: '70609c91b1d38b30',
      ja: '1264ce85cb77477c',
      ko: '0d1ee367345c7b79',
      pl: '95fd56c4e8dbff1a',
      pt: 'd704e6d386e1f2e2',
      ro: 'db4650528445e00e',
      ru: 'b902b989f50965ad',
      es: 'f46e2d520f262a29',
      th: 'cef37aa83ff3049b',
      vi: '8428de7d35ac7af6',
      ar: '38d97bfe9ace902f',
      bn: 'b55c507ba409dc3f',
      ca: '76b50b1559c13ec1',
      cs: '476dbef37abcbc11',
      el: '5dbe948f66167d24',
      eu: '74dfacbefa5a8ebb',
      fa: '4f84c64e7cfa92b9',
      fil: 'c7d1d53d07955062',
      hi: '135a0f413089c295',
      hu: '0885cd7aea67bd83',
      id: '7e3b1db5506a5ed3',
      'sr-Latn': '42ac6ce0779b4806',
      tr: 'd06051763937f802',
      uk: '178f9cf6068bce21',
      ur: 'c905f72629a6bde3',
      'zh-Hant': '0959d7e3aeb7cc84',
    });
  });
});
