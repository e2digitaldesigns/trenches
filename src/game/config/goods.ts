import type { GoodId } from '../types';

export interface Good {
  id: GoodId;
  name: string;
  min: number;
  max: number;
  /** News that sends the price up. */
  spike?: string;
  /** News that sends the price down. */
  crash?: string;
}

export const GOODS: readonly Good[] = [
  { id: 'coke', name: 'Cocaine', min: 15000, max: 29000, spike: 'Harbor bust. Cocaine prices are out of control.' },
  { id: 'heroin', name: 'Heroin', min: 5000, max: 13000, spike: 'A supplier got raided. Heroin is selling at crazy prices.' },
  { id: 'acid', name: 'Acid', min: 1000, max: 4400, crash: 'Some chemistry students flooded the block with cheap acid.' },
  { id: 'weed', name: 'Weed', min: 300, max: 900, crash: 'A truckload came up from Florida. Weed is dirt cheap.' },
  { id: 'speed', name: 'Speed', min: 70, max: 240, spike: 'Finals week. Everybody wants speed and nobody has it.' },
  { id: 'ludes', name: 'Ludes', min: 10, max: 60, crash: 'Somebody emptied a pharmacy. Ludes are practically free.' },
];

export const goodById = (id: GoodId): Good => GOODS.find(g => g.id === id)!;
