import { DIRTY } from '../../game/config/legal';
import { fallFee, sendFee, type CaughtLawyerChoice } from '../../game/court/dirty';
import { lawyerOdds } from '../../game/crew/lawyer';
import { money } from '../../game/format';
import { funds } from '../../game/funds';
import type { LawyerCaught } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import '../crew/TheftDialog.css';
import { ArrestScene } from '../scene/ArrestScene';

interface Props {
  caught: LawyerCaught;
}

/** Your lawyer went down for something they did for you. */
export function LawyerCaughtDialog({ caught: { lawyer } }: Props) {
  const { state: s, play } = useGame();
  const { name } = lawyer;
  const choose = (choice: CaughtLawyerChoice, id?: number) => () => play({ type: 'lawyerCaught', choice, lawyer: id });
  const chance = (odds: number) => `${Math.round(odds * 100)}%`;
  return (
    <Dialog>
      <ArrestScene />
      <h2>{name} got caught</h2>
      <p>Somebody talked about the judge. {name} is in a cell, and you have one more star. If {name} flips, that's a case against you. You have {money(funds(s))}.</p>
      <div className="choices">
        {s.lawyers.length
          ? s.lawyers.map(l => <button key={l.id} className="hot full" disabled={funds(s) < sendFee(l)} onClick={choose('send', l.id)}>Send {l.name}, {chance(lawyerOdds(l))}, {money(sendFee(l))}</button>)
          : <button className="full" disabled>You don't have another lawyer to send</button>}
        <button className="full" disabled={funds(s) < fallFee(lawyer)} onClick={choose('fall')}>Pay {name} to take the fall, {money(fallFee(lawyer))}</button>
        <button className="full" onClick={choose('cutLoose')}>Cut {name} loose</button>
      </div>
      <ul className="outcomes">
        <li><b>Send a lawyer.</b> Win, and {name} is back at work for you. Lose, and there's a {chance(DIRTY.flips.lost)} chance {name} flips.</li>
        <li><b>Take the fall.</b> {name} does the time and leaves you out of it, if the deal holds. {chance(DIRTY.flips.fall)} chance it doesn't.</li>
        <li><b>Cut loose.</b> It's free, and {name} is bitter. {chance(DIRTY.flips.cutLoose)} chance of flipping.</li>
      </ul>
    </Dialog>
  );
}
