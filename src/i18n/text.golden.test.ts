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

    expect(KEYS.length).toBe(2927);
    expect(hashes).toEqual({
      en: '47d209864f7b219c',
      bg: 'f5c3af8bc0647f8b',
      zh: 'bc2d4f749ab78fc4',
      fr: '314c03b0fd3452ab',
      de: '9b945fdf11060757',
      it: 'c3502a6f290d145f',
      ja: 'f6e49957849f6894',
      ko: 'eae191fb3d9d82ff',
      pl: '29ec260b2e2cc0e2',
      pt: 'f57481f3093b0b37',
      ro: '9d55f8c205d9db7b',
      ru: '07868ac06372b67d',
      es: '3179579e4ca7cd5e',
      th: '58c5d63d406c7074',
      vi: '3d7f46227ad1ad07',
      ar: '0c07849a04b20c06',
      bn: '95c2a3a70886fb68',
      ca: '3ff9dc3c87b8bc75',
      cs: '2f4f5e454b38ea65',
      el: '6ebf547af9a70e34',
      eu: '6592ba5f3ada08b6',
      fa: '1e95eb522db603b4',
      fil: 'a9e578c266d92487',
      hi: 'b00497b1904830e4',
      hu: '916c2dcb550c269c',
      id: '76cd291d931fb653',
      'sr-Latn': '54389e756f588431',
      tr: 'b10d7ecc0aae9641',
      uk: '3bab387720072863',
      ur: '2f6cf64987202c16',
      'zh-Hant': '868d438d9a983b2a',
    });
  });
});
