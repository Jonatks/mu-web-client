import { defineModule } from '../module';
import { installGensNet } from './gens';

// The chat log, party and guild state (`Social`) every module writes to; its packets are the chat,
// party, guild and guild_war nets. Its own: the gens info (gens.ts).
export default defineModule({
  id: 'social',
  core: true,
  install() {
    installGensNet();
  },
});
