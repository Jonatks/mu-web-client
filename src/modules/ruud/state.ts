import { makeAutoObservable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { addNotification } from '../chat';
import { askBalance, askShop, BUY_FULL, BUY_NOT_ENOUGH, BUY_OK, buyRequest, decodeBalance, decodeBuy, decodeShop, type RuudProduct } from './wire';

/** The hero's Ruud and the Ruud shop of its class (the server half is S19Ruud.cs). */
class RuudState {
  balance = 0;
  /** The server has told its Ruud (the module is on there). */
  known = false;
  products: RuudProduct[] = [];
  /** Set by `net.ts`: sends a payload to the server half. */
  send: ((payload: Uint8Array) => void) | null = null;

  constructor() {
    makeAutoObservable(this, { send: false });
  }

  refresh(): void {
    this.send?.(askBalance());
  }

  loadShop(): void {
    this.send?.(askShop());
  }

  buy(product: RuudProduct): void {
    this.send?.(buyRequest(product.index));
  }

  /** An answer from the server (`wire.ts`). */
  receive(payload: Uint8Array): void {
    runInAction(() => {
      switch (payload[0]) {
        case 0:
          this.balance = decodeBalance(payload);
          this.known = true;
          break;
        case 1:
          this.products = decodeShop(payload);
          break;
        case 2: {
          const { result, balance } = decodeBuy(payload);
          this.balance = balance;
          if (result === BUY_OK) addNotification(t('ruud.bought'));
          else addNotification(t(result === BUY_NOT_ENOUGH ? 'ruud.notEnough' : result === BUY_FULL ? 'ruud.full' : 'ruud.failed'), 'error');
          break;
        }
      }
    });
  }
}

export const Ruud = new RuudState();
