import { makeAutoObservable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import {
  askState, type CarriedPentagram, decodeState, type ErrtelRow, insertRequest, LEVEL_FAILED, LEVEL_NO_RUNES, LEVEL_NO_ZEN, LEVEL_OK, levelUpRequest, MOVE_BROKE, MOVE_KIND,
  MOVE_RADIANCE, type PentagramRow, RANK_NO_ZEN, RANK_OK, RANK_TOP, RANK_UP_LEVEL, rankUpRequest, STORE_FULL, STORE_OK, storeRequest, takeOutRequest, WEAR_LEVEL, wearRequest,
} from './wire';

/** The pentagram slot of the hero, the errtels in it and the ones kept (the server half is S19Pentagram.cs). */
class PentagramState {
  pentagrams: PentagramRow[] = [];
  errtels: ErrtelRow[] = [];
  /** The pentagrams and errtels in the inventory that can be stored. */
  carried: CarriedPentagram[] = [];
  /** The elemental damage and defense the worn pentagram gives now. */
  damage = 0;
  defense = 0;
  /** The Elemental Runes in the inventory (Adniel asks for them). */
  runes = 0;
  /** The server has answered (the module is on there). */
  known = false;
  /** Set by `net.ts`: sends a payload to the server half. */
  send: ((payload: Uint8Array) => void) | null = null;

  constructor() {
    makeAutoObservable(this, { send: false });
  }

  get worn(): PentagramRow | undefined {
    return this.pentagrams.find(p => p.worn);
  }

  refresh(): void {
    this.send?.(askState());
  }

  /** Wears a pentagram; without one it takes the worn one off. */
  wear(row?: PentagramRow): void {
    this.send?.(wearRequest(row?.id ?? 0));
  }

  store(carried: CarriedPentagram): void {
    this.send?.(storeRequest(carried.slot));
  }

  /** Puts a loose errtel into the worn pentagram. */
  insert(errtel: ErrtelRow): void {
    const worn = this.worn;
    if (worn) this.send?.(insertRequest(errtel.id, worn.id));
  }

  takeOut(errtel: ErrtelRow): void {
    this.send?.(takeOutRequest(errtel.id));
  }

  /** Adniel: raises the level of a loose errtel one level (the server may fail it). */
  levelUp(errtel: ErrtelRow): void {
    this.send?.(levelUpRequest(errtel.id));
  }

  /** A loose errtel of the same item, rank and from level 7 up that can be joined into `errtel`, or undefined. */
  partner(errtel: ErrtelRow): ErrtelRow | undefined {
    if (errtel.host || errtel.level < RANK_UP_LEVEL || !errtel.rankZen) return undefined;
    return this.errtels.find(e => e.id !== errtel.id && !e.host && e.num === errtel.num && e.rank === errtel.rank && e.level >= RANK_UP_LEVEL);
  }

  /** Adniel: joins `other` into `errtel`, which gets the next rank. */
  rankUp(errtel: ErrtelRow, other: ErrtelRow): void {
    this.send?.(rankUpRequest(errtel.id, other.id));
  }

  /** An answer from the server (`wire.ts`). */
  receive(payload: Uint8Array): void {
    if (payload[0] === 0) {
      const state = decodeState(payload);
      runInAction(() => {
        this.pentagrams = state.pentagrams;
        this.errtels = state.errtels;
        this.carried = state.carried;
        this.damage = state.damage;
        this.defense = state.defense;
        this.runes = state.runes;
        this.known = true;
      });
    } else if (payload[0] === 1) {
      if (payload[1] === STORE_OK) addNotification(t('pentagram.stored'));
      else addNotification(t(payload[1] === STORE_FULL ? 'pentagram.full' : 'pentagram.notPentagram'), 'error');
    } else if (payload[0] === 2) {
      if (payload[1] === WEAR_LEVEL) addNotification(t('pentagram.tooLow'), 'error');
      else if (payload[1] !== 0) addNotification(t('pentagram.notYours'), 'error');
    } else if (payload[0] === 3 && payload[1] !== 0) {
      const key = payload[1] === MOVE_KIND ? 'pentagram.kindTaken' : payload[1] === MOVE_RADIANCE ? 'pentagram.locked' : payload[1] === MOVE_BROKE ? 'pentagram.broke' : 'pentagram.notYours';
      addNotification(t(key), 'error');
    } else if (payload[0] === 4) {
      if (payload[1] === LEVEL_OK) addNotification(t('pentagram.leveled', { level: payload[2] }));
      else if (payload[1] === LEVEL_FAILED) addNotification(t('pentagram.levelFailed'), 'error');
      else addNotification(t(payload[1] === LEVEL_NO_ZEN ? 'pentagram.noZen' : payload[1] === LEVEL_NO_RUNES ? 'pentagram.noRunes' : 'pentagram.notYours'), 'error');
    } else if (payload[0] === 5) {
      if (payload[1] === RANK_OK) addNotification(t('pentagram.ranked'));
      else addNotification(t(payload[1] === RANK_NO_ZEN ? 'pentagram.noZen' : payload[1] === RANK_TOP ? 'pentagram.topRank' : 'pentagram.notYours'), 'error');
    }
  }
}

export const Pentagrams = new PentagramState();
