import { backOutChance, favorHint, favorWorth, friends, politician, warned } from '../../game/court/favors';
import { fineBase, fineDue, fineOff } from '../../game/court/fine';
import { topConnections } from '../../game/crew/lawyer';
import { money, percent } from '../../game/format';
import { funds } from '../../game/funds';
import { useGame } from '../../state/useGame';
import './FineBox.css';

/** What you owe, and who you can call to bring it down before you pay. */
export function FineBox() {
  const { state: s, play } = useGame();
  const { courtCase, consigliere } = s;
  if (!courtCase) return null;
  const off = fineOff(s);
  const people = friends(s);
  return (
    <div className="fine">
      <p>The fine</p>
      <p className="amount">{money(fineDue(s))}</p>
      {off > 0 && <p>{percent(off)} off {money(fineBase(funds(s)))}{topConnections(s) > 0 && ", counting your lawyer's connections"}.</p>}
      {people.length > 0
        ? (
          <ul className="friends" aria-label="Politicians you've backed">
            {people.map(cause => {
              const name = politician(cause);
              const called = courtCase.calls[cause.key];
              return (
                <li key={cause.key}>
                  <span>
                    <b>{name}</b>
                    <small>{called === undefined ? favorHint(s, cause) : called ? `Took ${percent(called)} off.` : 'Didn\'t come through.'}</small>
                  </span>
                  <button disabled={called !== undefined} onClick={() => play({ type: 'court', action: 'call', key: cause.key })} aria-label={`Call ${name}`}>
                    {called === undefined ? `Call, ${percent(favorWorth(s, cause))} off` : 'Called'}
                  </button>
                  {called === undefined && warned(s, cause) && <small className="warn">{consigliere!.name}: "Don't count on that one."</small>}
                </li>
              );
            })}
          </ul>
        )
        : <p className="hint">Nobody in office owes you anything. Politicians whose campaigns you paid for could bring this down.</p>}
      <div className="button-row"><button className="hot" onClick={() => play({ type: 'court', action: 'settle' })}>Pay {money(fineDue(s))}</button></div>
      {people.some(c => courtCase.calls[c.key] === undefined && backOutChance(s, c) > 0) && <p className="hint">Each of them takes one call. They can take your money and still not help.</p>}
    </div>
  );
}
