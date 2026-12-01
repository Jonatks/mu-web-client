import { makeAutoObservable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import { askState, type CarriedMuun, decodeState, equipRequest, MAIN, type MuunRow, STORE_FULL, STORE_OK, storeRequest, SUB } from './wire';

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
    }
  }
}

export const Muun = new MuunState();
