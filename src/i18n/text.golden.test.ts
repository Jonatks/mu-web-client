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

    expect(KEYS.length).toBe(2969);
    expect(hashes).toEqual({
      en: '74327f5c34710e1f',
      bg: '140930b739ae8477',
      zh: '897714676945994c',
      fr: 'a5c34007c332b45b',
      de: 'bf8956cbfc145d62',
      it: '776a205615155c27',
      ja: '6e42e748b7d04a40',
      ko: 'a8d0c20eb44c3fc8',
      pl: '8daea080a4f64dd8',
      pt: 'bb770209c6f00032',
      ro: '60830f6d7d4bb0e5',
      ru: '2e97762534f853ad',
      es: '5d874ba7741dbdbc',
      th: 'c4b1747b53891176',
      vi: 'ca5f3ec6dd4724af',
      ar: '831bcdddceb531a7',
      bn: '97f63382db34fad1',
      ca: '4a7f4a26760fd28b',
      cs: 'f05267116b52e7c7',
      el: 'ab6750220fa286d5',
      eu: 'f35821e34b46270d',
      fa: '617f45938810eddd',
      fil: '76663fcba395cfd8',
      hi: 'abec8ea6431cca1f',
      hu: '4dcd287b8f9e9668',
      id: '0c1d53a6cbd7bfc2',
      'sr-Latn': '0959ff1d138e70d6',
      tr: '0c89434ca7f58ac1',
      uk: '55ace1589971781d',
      ur: 'f102fb561c643a2a',
      'zh-Hant': 'f4d920aa12196b2e',
    });
  });
});
