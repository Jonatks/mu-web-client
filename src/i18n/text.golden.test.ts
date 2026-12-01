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

    expect(KEYS.length).toBe(2825);
    expect(hashes).toEqual({
      en: '2ccd0a84bb4f0924',
      bg: 'cef036eaa894ed13',
      zh: '4d81fa4c5a58f121',
      fr: '86b372db863b785c',
      de: 'c73b05eedc8478c1',
      it: 'e06cf057562b329e',
      ja: 'a0ad74d3c14f0b6e',
      ko: '2f46340ff2b6fb7c',
      pl: 'ed24560a6a73b622',
      pt: '7222c884e8132d2d',
      ro: '705e3ade559e9a8a',
      ru: '8c1df6476a8af362',
      es: '993da87a8b887a62',
      th: '8806b4239c9ab1b4',
      vi: '5816016b3191ef74',
      ar: '4e317ea487218c4d',
      bn: '4400e4b9be3e9cdf',
      ca: 'f7b83a1c06865b03',
      cs: 'd0d505c6e9dadde4',
      el: '7d30cc46b88bf7c4',
      eu: '1ed3976cf7169197',
      fa: '420608903e28c3e3',
      fil: '1916b18fdd3d8a06',
      hi: '8649281947fde92e',
      hu: '42d2a26bf2621be5',
      id: '458a05fbe5cfa520',
      'sr-Latn': '5f75cd3bef92adc9',
      tr: '164e947e3db2cf49',
      uk: '19577048e6c840f7',
      ur: 'b6d6e2d0d66d0501',
      'zh-Hant': '0adcbd2eaf790a01',
    });
  });
});
