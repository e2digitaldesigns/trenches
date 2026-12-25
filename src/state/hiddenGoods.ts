import type { GoodId } from '../game/types';
import { read, write } from './storage';

/** Drugs you've chosen not to see on the street. You still see one while you're carrying it. */
export const loadHiddenGoods = (): GoodId[] => {
  const saved = read('hiddenGoods');
  return Array.isArray(saved) ? (saved as GoodId[]) : [];
};
export const saveHiddenGoods = (hidden: GoodId[]) => write('hiddenGoods', hidden);
