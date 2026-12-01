import { makeAutoObservable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import {
  askState, type CarriedEarring, decodeState, type EarringOption, type EarringRow, LEFT, RAISE_FAILED, RAISE_OK, RAISE_STONES, RAISE_TOP, RAISE_ZEN,
  raiseRequest, RIGHT, STORE_FULL, STORE_OK, storeRequest, WEAR_LEVEL, wearRequest,
} from './wire';

/** The earring box of the hero and the two slots (the server half is S19Earring.cs). */
class EarringState {
  rows: EarringRow[] = [];
  /** The set bonus now (both sides of the same tier worn). */
  set: EarringOption[] = [];
  /** The Lapidary Stones in the inventory. */
  stones = 0;
  /** The earrings in the inventory that can be stored. */
  carried: CarriedEarring[] = [];
  /** The server has answered (the module is on there). */
  known = false;
  /** Set by `net.ts`: sends a payload to the server half. */
  send: ((payload: Uint8Array) => void) | null = null;

  constructor() {
    makeAutoObservable(this, { send: false });
  }

  get left(): EarringRow | undefined {
    return this.rows.find(r => r.slot === LEFT);
  }

  get right(): EarringRow | undefined {
    return this.rows.find(r => r.slot === RIGHT);
  }

  refresh(): void {
    this.send?.(askState());
  }

  /** Wears an earring on its side; without one it empties the side. */
  wear(side: number, row?: EarringRow): void {
    this.send?.(wearRequest(side, row?.id ?? 0));
  }

  store(carried: CarriedEarring): void {
    this.send?.(storeRequest(carried.slot));
  }

  raise(row: EarringRow): void {
    this.send?.(raiseRequest(row.id));
  }

  /** An answer from the server (`wire.ts`). */
  receive(payload: Uint8Array): void {
    if (payload[0] === 0) {
      const state = decodeState(payload);
      runInAction(() => {
        this.rows = state.rows;
        this.set = state.set;
        this.stones = state.stones;
        this.carried = state.carried;
        this.known = true;
      });
    } else if (payload[0] === 1) {
      if (payload[1] === STORE_OK) addNotification(t('earring.stored'));
      else addNotification(t(payload[1] === STORE_FULL ? 'earring.full' : 'earring.notEarring'), 'error');
    } else if (payload[0] === 2) {
      if (payload[1] === WEAR_LEVEL) addNotification(t('earring.tooLow'), 'error');
      else if (payload[1] !== 0) addNotification(t('earring.wrongSide'), 'error');
    } else if (payload[0] === 3) {
      if (payload[1] === RAISE_OK) addNotification(t('earring.raised', { level: payload[2] }));
      else if (payload[1] === RAISE_FAILED) addNotification(t('earring.failed'), 'error');
      else addNotification(t(payload[1] === RAISE_STONES ? 'earring.noStones' : payload[1] === RAISE_ZEN ? 'earring.noZen' : payload[1] === RAISE_TOP ? 'earring.top' : 'earring.notYours'), 'error');
    }
  }
}

export const Earrings = new EarringState();
