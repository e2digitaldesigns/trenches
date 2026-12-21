import { DIRTY_COP } from '../../game/config/people';
import { RULES } from '../../game/config/rules';
import { money } from '../../game/format';
import { bribeQuote } from '../../game/police';
import { carried } from '../../game/selectors';
import type { CopEncounter } from '../../game/types';
import { useGame } from '../../state/useGame';
import { HealthBar } from '../common/HealthBar';
import { WantedStars } from '../common/WantedStars';
import { DirtyCopScene } from '../scene/DirtyCopScene';
import { Dialog } from './Dialog';

interface Props {
  encounter: CopEncounter;
}

export function DirtyCopDialog({ encounter }: Props) {
  const { state: s, play } = useGame();
  const { cost, blocked } = bribeQuote(s, encounter);
  const favor = s.stars > RULES.dirtyCopStars ? `takes ${RULES.dirtyCopStars} stars off` : 'clears your stars';
  const payNote = {
    '': `If you pay, he walks away and ${favor}.`,
    fired: "You shot at him, so the deal's off.",
    refused: '',
    broke: `He wants ${money(cost)} and you have ${money(s.cash)}.`,
  }[blocked];
  const searchCost = carried(s) ? 'half the product in your coat' : "a quarter of your cash, since you're not carrying any product";

  return (
    <Dialog>
      <DirtyCopScene />
      <h2>{DIRTY_COP}</h2>
      <p>{encounter.note || `"${money(cost)} and I never saw you."`}</p>
      <div className="heat">Wanted <WantedStars count={s.stars} /></div>
      <HealthBar health={s.health} />
      <div className="choices">
        <button className={blocked ? undefined : 'hot'} disabled={!!blocked} onClick={() => play({ type: 'cops', choice: 'bribe' })}>{blocked ? 'Pay him' : `Pay ${money(cost)}`}</button>
        <button className={blocked ? 'hot' : undefined} onClick={() => play({ type: 'cops', choice: 'run' })}>Run</button>
        <button disabled={!s.guns} onClick={() => play({ type: 'cops', choice: 'shoot' })}>{s.guns ? 'Shoot' : 'No gun'}</button>
        <button onClick={() => play({ type: 'cops', choice: 'surrender' })}>Let him search you</button>
      </div>
      <p className="hint">{payNote} If he searches you, he takes {searchCost}.{s.guns > 0 && ' Shooting makes you even more wanted.'}</p>
    </Dialog>
  );
}
