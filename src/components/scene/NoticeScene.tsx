import type { Notice } from '../../game/types';
import { CornerScene } from './CornerScene';
import { FoundBagScene } from './FoundBagScene';
import { MuggedScene } from './MuggedScene';

interface Props {
  type: Notice['type'];
}

export function NoticeScene({ type }: Props) {
  switch (type) {
    case 'mugged': return <MuggedScene />;
    case 'found': return <FoundBagScene />;
    default: return <CornerScene />;
  }
}
