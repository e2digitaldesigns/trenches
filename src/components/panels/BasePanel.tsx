import { SHARK } from '../../game/config/people';
import { isBoss } from '../../game/estate/properties';
import { place } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { CharityPanel } from './CharityPanel';
import { HomeBasePanel } from './HomeBasePanel';
import { HospitalPanel } from './HospitalPanel';

interface Props {
  onOpen: OpenDialog;
}

/** Shows whatever this neighborhood offers besides trading. */
export function BasePanel({ onOpen }: Props) {
  const { state } = useGame();
  const here = place(state);
  const boss = isBoss(state);
  if (here.charity) return <CharityPanel name={here.charity} />;
  if (here.hospital) return <HospitalPanel />;
  if (here.home) return <HomeBasePanel onOpen={onOpen} />;
  return (
    <section aria-label="Home base">
      <h2>Home base</h2>
      <p className="hint">{boss ? 'You can bank and use your stash from the office.' : `${SHARK}, the bank and your stash are all in the Bronx.`} The hospital is in Harlem.</p>
    </section>
  );
}
