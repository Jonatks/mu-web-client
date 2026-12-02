import { makeAutoObservable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import { askState, type CarriedMuun, decodeState, equipRequest, EVOLVE_NO_ENERGY, EXCHANGE_OK, exchangeRequest, EVOLVE_NO_STONE, EVOLVE_OK, evolveRequest, MAIN, MERGE_MAXED, MERGE_OK, mergeRequest, type MuunRow, STORE_FULL, STORE_OK, storeRequest, SUB } from './wire';

/** The Muun inventory of the hero and the two slots (the server half is S19Muun.cs). */
class MuunState {
  rows: MuunRow[] = [];
  /** The Muuns in the inventory that can be stored. */
  carried: CarriedMuun[] = [];
  /** The server has answered (the module is on there). */
  known = false;
  /** Set by `net.ts`: sends a payload to the server half. */
  send: ((payload: Uint8Array) => void) | null = null;

  constructor() {
    makeAutoObservable(this, { send: false });
  }

  get main(): MuunRow | undefined {
    return this.rows.find(r => r.slot === MAIN);
  }

  get sub(): MuunRow | undefined {
    return this.rows.find(r => r.slot === SUB);
  }

  refresh(): void {
    this.send?.(askState());
  }

  /** Puts a Muun in the main or sub slot; without one it empties the slot. */
  equip(slot: number, row?: MuunRow): void {
    this.send?.(equipRequest(slot, row?.id ?? 0));
  }

  store(carried: CarriedMuun): void {
    this.send?.(storeRequest(carried.slot));
  }

  /** Spends the level 1 copy `source` to raise `target` one level (the same Muun, the server checks the rest). */
  merge(target: MuunRow, source: MuunRow): void {
    this.send?.(mergeRequest(target.id, source.id));
  }

  /** Evolves `target` with copies of it and an Evolution Stone (the server picks the copies and checks the rest). */
  evolve(target: MuunRow): void {
    this.send?.(evolveRequest(target.id));
  }

  /** Trades the copies of one Monica exchange (`EXCHANGES`) for the other Muun. */
  exchange(id: number): void {
    this.send?.(exchangeRequest(id));
  }

  /** An answer from the server (`wire.ts`). */
  receive(payload: Uint8Array): void {
    if (payload[0] === 0) {
      const { rows, carried } = decodeState(payload);
      runInAction(() => {
        this.rows = rows;
        this.carried = carried;
        this.known = true;
      });
    } else if (payload[0] === 1) {
      if (payload[1] === STORE_OK) addNotification(t('muun.stored'));
      else addNotification(t(payload[1] === STORE_FULL ? 'muun.full' : 'muun.notMuun'), 'error');
    } else if (payload[0] === 2) {
      if (payload[1] === MERGE_OK) addNotification(t('muun.merged'));
      else addNotification(t(payload[1] === MERGE_MAXED ? 'muun.maxed' : 'muun.mergeRefused'), 'error');
    } else if (payload[0] === 3) {
      if (payload[1] === EVOLVE_OK) addNotification(t('muun.evolved'));
      else addNotification(t(payload[1] === EVOLVE_NO_STONE ? 'muun.noStone' : payload[1] === EVOLVE_NO_ENERGY ? 'muun.noEnergy' : 'muun.evolveRefused'), 'error');
    } else if (payload[0] === 4) {
      if (payload[1] === EXCHANGE_OK) addNotification(t('muun.exchanged'));
      else addNotification(t('muun.exchangeRefused'), 'error');
    }
  }
}

export const Muun = new MuunState();
