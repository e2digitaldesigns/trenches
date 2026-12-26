import { isSupplier } from '../../game/sitDowns/people';
import type { SitDownWho } from '../../game/types';
import { LunchScene } from '../scene/LunchScene';
import { SupplierScene } from '../scene/SupplierScene';

interface Props {
  who: SitDownWho;
}

/** Suppliers meet on their own ground, and bosses meet over dinner. */
export const SitDownScene = ({ who }: Props) => (isSupplier(who) ? <SupplierScene good={who} /> : <LunchScene />);
