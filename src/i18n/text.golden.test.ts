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

    expect(KEYS.length).toBe(2785);
    expect(hashes).toEqual({
      en: '1e74c17300d3c415',
      bg: 'b9457fb447365b45',
      zh: 'b466c24d73d29d6f',
      fr: '4a4dc22980c45b66',
      de: 'be0778644169159e',
      it: 'c724a37d15762a77',
      ja: 'dcfbdd153de483e2',
      ko: '3b1cf72d1717686f',
      pl: '1e85f4ac1d3f8c0f',
      pt: '8e881cc854c32bc3',
      ro: 'e517b8d820215b38',
      ru: 'fa2b6c29f3d9937e',
      es: '9df1da80a61e468a',
      th: 'e5e663dfb2300e4a',
      vi: '0fb84104d8ad1e6f',
      ar: '4ed59e4216759e12',
      bn: 'fa5bb0140b66c821',
      ca: '318e5b322b06bcdf',
      cs: '681fd2787d9b9ea7',
      el: '6ce92932689cb201',
      eu: '180d907c000b663d',
      fa: '94880f9934747f89',
      fil: 'f3c307317a46dfde',
      hi: '172538c0eb8c18f7',
      hu: '6bcdd2945b92663f',
      id: '039ac255124acb7c',
      'sr-Latn': 'c8564d4f9613613a',
      tr: 'e848638bcd2942a8',
      uk: 'f50f96b687655894',
      ur: '49efda17bcc7d00b',
      'zh-Hant': '057940cddbd8cf08',
    });
  });
});
