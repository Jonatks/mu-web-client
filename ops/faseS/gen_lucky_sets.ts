// Fase S16: los 11 sets de los Lucky Items (ids ancient 39 a 49 del S19), como los de Mastery y a continuacion de ellos.
//   bun ops/faseS/gen_lucky_sets.ts sql <lucky_sets.json>                    > lucky_sets.sql
//   bun ops/faseS/gen_lucky_sets.ts client <lucky_sets.json> <Data/Local>    (en la VM, como client_sets.sh)
// Los Mastery usan los ids del servidor 0x50 a 0x8e y los numeros del cliente 69 a 131: aqui, 0x8f en adelante y 132 en adelante.
import { readFileSync } from 'node:fs';
import { client, sql } from './gen_mastery_sets';
import type { SetS19 } from '../bloodangel/gen_sets';

const FIRST_HI = 0x8f;
const FIRST_NUMBER = 132;

const [mode, json, root] = process.argv.slice(2);
const sets = JSON.parse(readFileSync(json ?? '', 'utf8')) as SetS19[];
if (mode === 'sql') process.stdout.write(sql(sets, FIRST_HI, FIRST_NUMBER, 'Lucky', 'lucky_sets.sql', 'lucky_items.sql'));
else if (mode === 'client' && root) client(sets, root, FIRST_NUMBER, '.bak16');
else throw new Error('uso: gen_lucky_sets.ts sql <lucky_sets.json> | client <lucky_sets.json> <Data/Local>');
