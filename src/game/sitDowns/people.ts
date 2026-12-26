import { SUPPLIERS, supplierOf } from '../config/suppliers';
import { rivalAt } from '../config/turf';
import type { GoodId, SitDownWho } from '../types';

export const isSupplier = (who: SitDownWho): who is GoodId => SUPPLIERS.some(({ good }) => good === who);

/** Who he's sitting down with, by name. */
export const nameOf = (who: SitDownWho) => (isSupplier(who) ? supplierOf(who).contact : rivalAt(who)?.boss ?? '');
