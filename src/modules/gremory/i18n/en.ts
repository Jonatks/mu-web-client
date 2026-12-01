/** English text of the `gremory` module. See src/i18n/readme.md. */

const en = {
  'gremory.title': 'Gremory Case',
  'gremory.button': 'Gremory Case',
  'gremory.empty': 'Nothing waiting for you.',
  'gremory.claim': 'Claim',
  'gremory.claimed': 'Item moved to your inventory.',
  'gremory.full': 'Your inventory has no room for it.',
  'gremory.gone': 'This reward is no longer there.',
  'gremory.left': '{time} left',
  'gremory.source.chaosCastle': 'Chaos Castle',
  'gremory.source.bloodCastle': 'Blood Castle',
  'gremory.source.illusionTemple': 'Illusion Temple',
  'gremory.source.doppelganger': 'Doppelganger',
  'gremory.source.devilSquare': 'Devil Square',
  'gremory.source.imperialGuardian': 'Imperial Guardian',
  'gremory.source.event': 'Event',
  'gremory.source.gift': 'GM gift',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'src/modules/gremory': typeof en;
  }
}
