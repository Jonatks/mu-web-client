// Mide cuanto tarda el servidor en contestar cada accion del jugador, con el mismo cliente de red del juego.
// Uso: MU_BOT_PASS=<clave> bun install/cli/medir.ts <ws-url> <cuenta> [personaje]
import { GameClient } from './loginCheck';
import {
  CreateCharacterPacket, HitRequestPacket, LoginShortPasswordPacket, MuHelperStatusChangeRequestPacket,
  RequestCharacterListPacket, SelectCharacterPacket, WarpCommandRequestPacket, ClientReadyAfterMapChangePacket,
} from '../../versions/shared/packets/ClientToServerPackets';
import { CharacterListPacket, LoginResponsePacket } from '../../versions/shared/packets/ServerToClientPackets';
import { Xor3Byte } from '../../src/controllers/net/encryption/xor3';
import { getSizeOfPacketType, stringToBytes } from '../../src/controllers/net/wireUtils';
import { CharacterClassNumber } from '../../src/core/types';
import { gameVersion } from '../../versions/season6';

const [url, login, name = 'ZBotMed'] = process.argv.slice(2);
const password = process.env.MU_BOT_PASS ?? '';
const bytesOf = (p: { buffer: DataView }) => new Uint8Array(p.buffer.buffer, p.buffer.byteOffset, p.buffer.byteLength).slice();
const is = (p: Uint8Array, code: number, sub?: number) => {
  const at = getSizeOfPacketType(p[0]);
  return p[at] === code && (sub === undefined || p[at + 1] === sub);
};
const rows: [string, string][] = [];
const note = (what: string, ms: number | null) => {
  rows.push([what, ms === null ? 'sin respuesta' : `${ms.toFixed(0)} ms`]);
  console.log(`${what.padEnd(46)} ${rows[rows.length - 1][1]}`);
};

/** Sends a packet and times the first matching answer, or null when none comes. */
async function ask(c: GameClient, packet: Uint8Array, match: (p: Uint8Array) => boolean, ms = 5000): Promise<number | null> {
  const t = performance.now();
  c.send(packet);
  try {
    await c.next(match, 'answer', ms);
    return performance.now() - t;
  } catch {
    return null;
  }
}

const t0 = performance.now();
const client = await GameClient.open(url);
await client.next(p => is(p, 0xf1, 0x00), 'GameServerEntered');
note('conectar (ws + saludo del servidor)', performance.now() - t0);

const n = stringToBytes(login, 10), s = stringToBytes(password, 10);
Xor3Byte(n); Xor3Byte(s);
const lp = LoginShortPasswordPacket.createPacket();
lp.setUsername(n, n.length); lp.setPassword(s, s.length);
lp.setClientVersion(gameVersion.clientVersionBytes); lp.setClientSerial(gameVersion.serialBytes);
const tin = performance.now();
client.send(bytesOf(lp));
const answer = await client.next(p => is(p, 0xf1, 0x01), 'LoginResponse', 20000);
note('iniciar sesion', performance.now() - tin);
console.log('resultado del inicio de sesion:', new LoginResponsePacket(new DataView(answer.buffer)).Success);

const req = RequestCharacterListPacket.createPacket();
req.Language = 0;
const tl = performance.now();
client.send(bytesOf(req));
const list = new CharacterListPacket(new DataView((await client.next(p => is(p, 0xf3, 0x00), 'CharacterList')).buffer));
note('lista de personajes', performance.now() - tl);
const names = list.getCharacters(list.CharacterCount).map(c => c.Name);

if (!names.includes(name)) {
  const cr = CreateCharacterPacket.createPacket();
  cr.setName(name); cr.Class = CharacterClassNumber.DarkKnight;
  note('crear personaje', await ask(client, bytesOf(cr), p => is(p, 0xf3, 0x01)));
}

const inbox: Uint8Array[] = [];
const sel = SelectCharacterPacket.createPacket();
sel.setName(name);
note('entrar al mundo (CharacterInformation)', await ask(client, bytesOf(sel), p => is(p, 0xf3, 0x03), 15000));
client.send(bytesOf(ClientReadyAfterMapChangePacket.createPacket()));
await Bun.sleep(3000);

// Monstruos a la vista: C2 13 (paquete de objetos nuevos); cada entrada empieza con el id (2 bytes, big endian).
const ids: number[] = [];
for (;;) {
  try {
    const p = await client.next(q => is(q, 0x13) || is(q, 0x12), 'viewport', 200);
    const at = getSizeOfPacketType(p[0]);
    if (p[at] === 0x13) { const count = p[at + 1]; const size = 9 + 0; void size; ids.push(((p[at + 2] & 0x7f) << 8) | p[at + 3]); void count; }
  } catch { break; }
}
note('objetos a la vista (paquetes 0x13)', ids.length);

for (let i = 0; i < 5; i++) {
  const hp = MuHelperStatusChangeRequestPacket.createPacket();
  hp.PauseStatus = i % 2 === 0;
  note(`ayudante (mu helper) #${i + 1}`, await ask(client, bytesOf(hp), p => is(p, 0xbf, 0x51)));
}
for (const id of ids.slice(0, 3)) {
  for (let i = 0; i < 3; i++) {
    const hit = HitRequestPacket.createPacket();
    hit.TargetId = id; hit.AttackAnimation = 120; hit.LookingDirection = 1;
    note(`golpe a ${id} #${i + 1}`, await ask(client, bytesOf(hit), p => is(p, 0x11), 2500));
  }
}
const warp = WarpCommandRequestPacket.createPacket();
warp.CommandKey = 0; warp.WarpInfoIndex = Number(process.env.MU_BOT_WARP ?? 2);
note('teletransporte (warp) hasta MapChanged', await ask(client, bytesOf(warp), p => is(p, 0x1c, 0x0f), 15000));

void inbox;
client.close();
