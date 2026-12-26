import type { PlaceId } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { TurfRow } from './TurfRow';
import './TurfPanel.css';

const PLACES: readonly PlaceId[] = ['harlem', 'park', 'midtown', 'brooklyn', 'coney'];

interface Props {
  onOpen: OpenDialog;
}

/** The crews that run every neighborhood but yours. Appears with the crew stage. */
export function TurfPanel({ onOpen }: Props) {
  const { state: s } = useGame();
  if (s.stage === 'street') return null;
  return (
    <section aria-label="Other crews">
      <h2>Other crews</h2>
      {PLACES.map(place => {
        const turf = s.turf[place];
        return turf && <TurfRow key={place} place={place} turf={turf} onOpen={onOpen} />;
      })}
      <p className="hint">The Bronx is yours. Everywhere else, somebody already sells. A crew that works for you buys your product at a discount, so it pays once you buy straight from a supplier. They owe you nothing if they get arrested, so treat them well and they keep quiet.</p>
    </section>
  );
}
