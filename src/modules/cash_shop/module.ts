import { defineModule } from '../module';
import { installNet } from './net';

export default defineModule({
  id: 'cash_shop',
  install: installNet,
});
