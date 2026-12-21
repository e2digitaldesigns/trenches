import { findRunner } from '../../game/crew/members';
import { money } from '../../game/format';
import { enforcer, selfOdds } from '../../game/payback';
import type { Robbery } from '../../game/types';
import { useGame } from '../../state/useGame';
import { CornerScene } from '../scene/CornerScene';
import { MuggedScene } from '../scene/MuggedScene';
import { Dialog } from './Dialog';

const percent = (odds: number) => `${Math.round(odds * 100)}%`;

interface Props {
  robbery: Robbery;
}

export function RobberyDialog({ robbery }: Props) {
  const { state: s, play } = useGame();
  const victim = robbery.victim === null ? undefined : findRunner(s, robbery.victim);
  const helper = enforcer(s, robbery);
  const lost = money(robbery.lost);
  return (
    <Dialog>
      {victim ? <CornerScene /> : <MuggedScene />}
      <h2>{victim ? `${victim.name} got robbed` : 'They got your money'}</h2>
      <p>{victim ? `Somebody took ${lost} of your money off ${victim.name}.` : `They ran off with ${lost}. You have ${money(s.cash)} left on you.`} The street is waiting to see what you do.</p>
      <div className="choices">
        <button className="hot" onClick={() => play({ type: 'robbery', choice: 'self' })}>Go after them, {percent(selfOdds(s))}</button>
        <button disabled={!helper} onClick={() => play({ type: 'robbery', choice: 'crew' })}>{helper ? `Send ${helper.name}, ${percent(helper.odds)}` : 'No crew to send'}</button>
        <button className="full" onClick={() => play({ type: 'robbery', choice: 'letGo' })}>Let it go</button>
      </div>
      <p className="hint">
        Win and you get the money back and more respect, so fewer people try it. {s.guns ? 'Guns help, but the cops might notice.' : 'A gun would help your odds.'}{' '}
        If you lose, you get hurt.{helper && ` ${helper.name} takes a ${percent(helper.cut)} cut, and you stay out of it.`} Let it go and you look weak, so it happens more often.
      </p>
    </Dialog>
  );
}
