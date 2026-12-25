import { makeUpCost } from '../../game/rusk/answer';
import { DIRTY_COP } from '../../game/config/people';
import { RUSK } from '../../game/config/rusk';
import { money } from '../../game/format';
import { onPayroll, ruskHold, ruskMood, ruskPay } from '../../game/rusk/rusk';
import { worth } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import './RuskPanel.css';

/** Where you stand with the dirty cop, once you've met him. */
export function RuskPanel() {
  const { state: s, play } = useGame();
  const { rusk } = s;
  if (!rusk.met) return null;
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
          {paying
            ? <button onClick={() => play({ type: 'ruskPay', paying: false })}>Stop paying him</button>
            : <button onClick={() => play({ type: 'ruskPay', paying: true })}>Put him on your payroll, {money(ruskPay(worth(s)))}</button>}
        </div>
      )}
      <p className="hint">{rusk.owned
        ? 'He works for you now. He keeps narcotics off your runners and his warnings are always true.'
        : 'When he\'s paid and happy, he warns you about rival crews and keeps the heat off. When he\'s angry, his tips go bad and he can set you up, even at your bodegas. Every bag you hold and every payment is something on him.'}</p>
    </section>
  );
}
