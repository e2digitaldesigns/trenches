import { RULES } from '../../game/config/rules';
import { shortMoney } from '../../game/format';
import { stashSpacePrice } from '../../game/homeBase';
import { isEndless, stashed } from '../../game/selectors';
import { useGame } from '../../state/useGame';

/** Endless games only. Stash space can be bought from anywhere. */
export function StashRow() {
  const { state: s, play } = useGame();
  if (!isEndless(s)) return null;
  const price = stashSpacePrice(s);
  return (
    <div className="market-row">
      <div><b>Stash</b><small>In the Bronx</small></div>
      <div className="muted">{stashed(s)} of {s.stashSpace} spaces used</div>
      <div className="actions">
        <button disabled={s.cash < price} onClick={() => play({ type: 'buyStashSpace' })}>Add {RULES.stashBonus}, {shortMoney(price)}</button>
      </div>
    </div>
  );
}
