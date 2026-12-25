import { makeUpCost } from '../../game/rusk/answer';
import { DIRTY_COP } from '../../game/config/people';
import { RUSK } from '../../game/config/rusk';
import { money } from '../../game/format';
import { useState } from 'react';
import { RUSK_SERVICES } from '../../game/config/ruskDeal';
import { covers, onPayroll, ruskHold, ruskMood } from '../../game/rusk/rusk';
import { RuskDealForm } from './RuskDealForm';
import { useGame } from '../../state/useGame';
import './RuskPanel.css';

/** Where you stand with the dirty cop, once you've met him. */
export function RuskPanel() {
  const { state: s, play } = useGame();
  const { rusk } = s;
  const [changing, setChanging] = useState(false);
  if (!rusk.met) return null;
  if (rusk.dead) return <section className="rusk" aria-label={DIRTY_COP}><h2>{DIRTY_COP}</h2><p>Rusk is dead. Nobody at the precinct is looking out for you now.</p></section>;
  const paying = onPayroll(s);
  return (
    <section className="rusk" aria-label={DIRTY_COP}>
      <h2>{DIRTY_COP}</h2>
      <div className="rope" aria-label={`Who has the upper hand: ${ruskHold(s)}`}>
        <span>He owns you</span>
        <span className="track"><i style={{ left: `${(rusk.owned ? 100 : rusk.leverage + 100) / 2}%` }} /></span>
        <span>You own him</span>
      </div>
      <p><b>{ruskHold(s)}</b>. He's {ruskMood(s).toLowerCase()}.{paying && ` You pay him ${money(rusk.pay)} every ${RUSK.payEvery} days.`}</p>
      {!rusk.owned && (
        <div className="button-row">
          {rusk.mood < RUSK.starMood && <button className={rusk.mood < RUSK.angryAt ? 'hot' : undefined} disabled={s.cash + s.bank < makeUpCost(s)} onClick={() => play({ type: 'ruskPay', paying: true, makeUp: true })}>Make it right, {money(makeUpCost(s))}</button>}
          {!!rusk.owed && <button className="hot" disabled={s.cash + s.bank < rusk.owed} onClick={() => play({ type: 'ruskPay', paying: true, late: true })}>Pay what you owe him, {money(rusk.owed)}</button>}
          {paying && !rusk.talk && <button onClick={() => setChanging(!changing)}>{changing ? 'Keep the deal as it is' : 'Change the deal'}</button>}
          {paying && <button onClick={() => play({ type: 'ruskPay', paying: false })}>Stop paying him</button>}
        </div>
      )}
      {paying && !changing && !rusk.talk && (
        <ul className="rusk-services">
          {RUSK_SERVICES.filter(x => covers(s, x.id)).map(x => <li key={x.id}><b>{x.label}</b><span>{x.about}</span></li>)}
          {!!rusk.freeWeeks && <li><b>Owed a favor</b><span>He'll let {rusk.freeWeeks === 1 ? 'the next payday' : `${rusk.freeWeeks} paydays`} slide.</span></li>}
        </ul>
      )}
      {!rusk.owned && !rusk.dead && (!paying || changing || rusk.talk) && <RuskDealForm />}
      <p className="hint">{rusk.owned
        ? 'He works for you now. He keeps narcotics off your runners and his warnings are always true.'
        : 'Pay him only for what you need, and haggle. When he\'s angry, his tips go bad and he can set you up, even at your bodegas. A favor you do him buys a free week and a star off your file. Every bag you hold and every payment is something on him.'}</p>
    </section>
  );
}
