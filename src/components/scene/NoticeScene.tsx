import type { Notice } from '../../game/types';
import { CornerScene } from './CornerScene';
import { FoundBagScene } from './FoundBagScene';
import { MuggedScene } from './MuggedScene';
import { SupplierScene } from './SupplierScene';

interface Props {
  notice: Notice;
}

export function NoticeScene({ notice }: Props) {
  switch (notice.type) {
    case 'mugged': return <MuggedScene />;
    case 'found': return <FoundBagScene />;
    case 'supplierCall':
    case 'supplierHit': return <SupplierScene good={notice.good} />;
    default: return <CornerScene />;
  }
}
