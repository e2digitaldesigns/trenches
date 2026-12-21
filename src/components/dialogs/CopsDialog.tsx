import { COP } from '../../game/config/people';
import { money } from '../../game/format';
import { bribeQuote } from '../../game/police';
import type { CopEncounter } from '../../game/types';
import { useGame } from '../../state/useGame';
import { HealthBar } from '../common/HealthBar';
import { WantedStars } from '../common/WantedStars';
import { ChaseScene } from '../scene/ChaseScene';
import { Dialog } from './Dialog';

interface Props {
  encounter: CopEncounter;
}

export function CopsDialog({ encounter }: Props) {
  const { state: s, play } = useGame();
  const { deputies, note } = encounter;
  const { cost, refuse, blocked } = bribeQuote(s, encounter);
  const crew = deputies ? ` and ${deputies} ${deputies > 1 ? 'deputies' : 'deputy'}` : '';
  const bribeNote = {
    '': `There's a ${Math.round(refuse * 100)}% chance he turns a bribe down.`,
    fired: "You shot at them, so it's too late for a bribe.",
    refused: 'He already turned your money down.',
    broke: `A bribe would cost ${money(cost)}. You have ${money(s.cash)}.`,
  }[blocked];

  return (
    <Dialog>
      <ChaseScene deputies={deputies} />
      <h2>{COP}{crew}</h2>
      <p>{note || (deputies ? "They're chasing you!" : "He's chasing you!")}</p>
      <div className="heat">Wanted <WantedStars count={s.stars} /></div>
      <HealthBar health={s.health} />
      <div className="choices">
        <button className="hot" onClick={() => play({ type: 'cops', choice: 'run' })}>Run</button>
        <button disabled={!s.guns} onClick={() => play({ type: 'cops', choice: 'shoot' })}>{s.guns ? 'Shoot' : 'No gun'}</button>
        <button disabled={!!blocked} onClick={() => play({ type: 'cops', choice: 'bribe' })}>{blocked ? 'Bribe' : `Bribe ${money(cost)}`}</button>
        <button onClick={() => play({ type: 'cops', choice: 'surrender' })}>Give up</button>
      </div>
      <p className="hint">
        {bribeNote} Giving up costs you everything in your coat and a quarter of your cash.{s.guns > 0 && ' Shooting makes you even more wanted.'}
      </p>
    </Dialog>
  );
}
