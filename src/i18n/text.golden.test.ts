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

    expect(KEYS.length).toBe(2933);
    expect(hashes).toEqual({
      en: '8b11b56d8d52b071',
      bg: '81413a1af5785f22',
      zh: 'b16b881833613804',
      fr: '101d452052ddcdb9',
      de: 'f8dc16d718a7f788',
      it: '2dbaa3c033c6c2e6',
      ja: '52a88da481289fea',
      ko: '5fd5c86a4c56c3e8',
      pl: '8f0c5ae26bf63f4e',
      pt: '19df681da2cffde4',
      ro: '2ec17303053dc10e',
      ru: 'fcfb3962941216fc',
      es: '8579c82d97bb2068',
      th: 'cc18082cc7c3f9e5',
      vi: '7a70cb875941ff52',
      ar: 'c3cb8982c28f400b',
      bn: '1bda4f296329d747',
      ca: '8e5d2cd2e1acea91',
      cs: '785ff4340c518d77',
      el: '2570349392bde97b',
      eu: 'f309db0d72ef3d44',
      fa: '6e52176b7f2b8385',
      fil: '6cf4ec7bae7b59b0',
      hi: 'd890ba933a3e3d3a',
      hu: 'd6dbe5f88d529730',
      id: 'd7de57705684cf51',
      'sr-Latn': '36484432d4234e54',
      tr: '929a1f01cbd232b4',
      uk: 'eeab74d7fce08d96',
      ur: '5c34863d42fe3180',
      'zh-Hant': '04383a4ab1c3d5be',
    });
  });
});
