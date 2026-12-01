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

    expect(KEYS.length).toBe(2841);
    expect(hashes).toEqual({
      en: '076e57c9612c0960',
      bg: '646051be941b73e9',
      zh: '0cb057171cf4d592',
      fr: 'b569e9a877bd9059',
      de: 'ec271071d8003461',
      it: 'a8aa21d6817b9424',
      ja: '6af87a4023c08d40',
      ko: '1910dc7583216510',
      pl: 'c7607f44679ca16c',
      pt: '9f800ce8f70f6ad7',
      ro: 'ed48a4da40155233',
      ru: 'a7c3af3f52b463b1',
      es: '4e50aba682327e38',
      th: 'a61b92e0a7d149e1',
      vi: 'ea2d6906104f83db',
      ar: 'bb3b93fdccdc3344',
      bn: '0e8ae7492591afc4',
      ca: 'ebace1de133d533c',
      cs: '05364c1acfef20d2',
      el: 'bc62e7da5f873cb1',
      eu: '7f2e058faa9c9f67',
      fa: 'e008b9462909e9cb',
      fil: 'b8a179a521ad22b1',
      hi: '2dde58ff5467d0f0',
      hu: '2a4bc50ebd12536e',
      id: 'cc10c59745c65367',
      'sr-Latn': 'f0359285191d5e66',
      tr: 'fd350b1c5f4d8894',
      uk: '407fb5c9f1fff6dd',
      ur: 'a5e01145ab57e994',
      'zh-Hant': 'a17e865758adc3e8',
    });
  });
});
