import { makeAutoObservable, runInAction } from 'mobx';
import type { Item } from '@/ecs/world';
import { ItemSerializer } from '@/controllers/item_rules/itemSerializer';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import { askList, CLAIM_FULL, CLAIM_OK, claimRequest, decodeClaim, decodeList } from './wire';

/** One entry as the window draws it: its item, where it came from and when it ends. */
export type GremoryRow = { id: number; source: number; item: Item; endsAt: number };

/** The rewards waiting in the Gremory Case of the hero (the server half is S19Gremory.cs). */
class GremoryState {
  rows: GremoryRow[] = [];
  /** The server has answered (the module is on there). */
  known = false;
  /** Set by `net.ts`: sends a payload to the server half. */
  send: ((payload: Uint8Array) => void) | null = null;

  constructor() {
    makeAutoObservable(this, { send: false });
  }

  refresh(): void {
    this.send?.(askList());
  }

  claim(row: GremoryRow): void {
    this.send?.(claimRequest(row.id));
  }

  /** An answer from the server (`wire.ts`). */
  receive(payload: Uint8Array): void {
    switch (payload[0]) {
      case 0: {
        const now = Date.now();
        const rows = decodeList(payload).map(e => ({ id: e.id, source: e.source, item: ItemSerializer.DeserializeItem(e.item), endsAt: now + e.seconds * 1000 }));
        runInAction(() => {
          this.rows = rows;
          this.known = true;
        });
        break;
      }
      case 1: {
        const { result } = decodeClaim(payload);
        if (result === CLAIM_OK) addNotification(t('gremory.claimed'));
        else addNotification(t(result === CLAIM_FULL ? 'gremory.full' : 'gremory.gone'), 'error');
        this.refresh();
        break;
      }
      case 2:
        this.refresh();
        break;
    }
  }
}

export const Gremory = new GremoryState();
