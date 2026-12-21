import { supplierOf } from '../../game/config/suppliers';
import { findRunner } from '../../game/crew/members';
import { money } from '../../game/format';
import { enforcer, selfOdds, victimEnforcer, victimName } from '../../game/payback';
import type { Robbery } from '../../game/types';
import { useGame } from '../../state/useGame';
import { CornerScene } from '../scene/CornerScene';
import { MuggedScene } from '../scene/MuggedScene';
import { Dialog } from './Dialog';

const odds = (share: number) => `${Math.round(share * 100)}%`;

interface Props {
  robbery: Robbery;
}

export function RobberyDialog({ robbery }: Props) {
  const { state: s, play } = useGame();
  const { good, units, lost } = robbery;
  const name = victimName(s, robbery.victim);
  const runner = robbery.victim === null ? undefined : findRunner(s, robbery.victim);
  const helper = enforcer(s, robbery);
  const victim = victimEnforcer(s, robbery);
  const what = good && units ? `${units} ${supplierOf(good).unit}, worth ${money(lost)} on the street` : money(lost);
  return (
    <Dialog>
      {name ? <CornerScene /> : <MuggedScene />}
      <h2>{name ? `${name} got robbed` : 'They got your money'}</h2>
      <p>{name ? `Somebody took ${what}.` : `They ran off with ${what}. You have ${money(s.cash)} left on you.`} The street is waiting to see what you do.</p>
      <div className="choices">
        {victim && <button className="hot full" onClick={() => play({ type: 'robbery', choice: 'victim' })}>Tell {victim.name} to get it back, {odds(victim.odds)}</button>}
        <button className={victim ? undefined : 'hot'} onClick={() => play({ type: 'robbery', choice: 'self' })}>Go after them, {odds(selfOdds(s))}</button>
        <button disabled={!helper} onClick={() => play({ type: 'robbery', choice: 'crew' })}>{helper ? `Send ${helper.name}, ${odds(helper.odds)}` : 'Nobody else to send'}</button>
        <button className="full" onClick={() => play({ type: 'robbery', choice: 'letGo' })}>Let it go</button>
      </div>
      <p className="hint">
        {name
          ? `Get it back and you decide what happens to the thief. If you don't, ${runner ? `${name}'s reputation and yours both drop` : 'your reputation drops'}, and robberies happen more often.`
          : 'Get it back and you decide what happens to the thief. Let it go and you look weak, so it happens more often.'}{' '}
        If you go yourself and lose, you get hurt.{helper && ` ${helper.name} keeps ${odds(helper.cut)} of what they get back.`}
      </p>
    </Dialog>
  );
}
