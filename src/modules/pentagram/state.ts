import { makeAutoObservable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import {
  askState, type CarriedPentagram, decodeState, type ErrtelRow, insertRequest, MOVE_KIND, MOVE_RADIANCE, type PentagramRow, STORE_FULL, STORE_OK,
  storeRequest, takeOutRequest, WEAR_LEVEL, wearRequest,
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
        this.known = true;
      });
    } else if (payload[0] === 1) {
      if (payload[1] === STORE_OK) addNotification(t('pentagram.stored'));
      else addNotification(t(payload[1] === STORE_FULL ? 'pentagram.full' : 'pentagram.notPentagram'), 'error');
    } else if (payload[0] === 2) {
      if (payload[1] === WEAR_LEVEL) addNotification(t('pentagram.tooLow'), 'error');
      else if (payload[1] !== 0) addNotification(t('pentagram.notYours'), 'error');
    } else if (payload[0] === 3 && payload[1] !== 0) {
      addNotification(t(payload[1] === MOVE_KIND ? 'pentagram.kindTaken' : payload[1] === MOVE_RADIANCE ? 'pentagram.locked' : 'pentagram.notYours'), 'error');
    }
  }
}

export const Pentagrams = new PentagramState();
