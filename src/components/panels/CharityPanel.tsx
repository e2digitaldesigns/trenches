import { canDonate, donationCost } from '../../game/charity';
import { money } from '../../game/format';
import type { GameState } from '../../game/types';
import { useGame } from '../../state/useGame';

function hint(s: GameState, cost: number): string {
  if (!s.stars) return "You're not wanted right now. If you ever are, donating here takes stars off.";
  const left = s.stars - 1;
  const funds = s.cash + s.bank;
  const note = funds < cost ? ` You only have ${money(funds)}.` : s.cash < cost ? " The bank covers what your cash can't." : '';
  return `Takes you down to ${left} star${left === 1 ? '' : 's'}. The price depends on your stars and how much money you have, up to a limit. The fewer stars, the less it costs.${note}`;
}

interface Props {
  name: string;
}

export function CharityPanel({ name }: Props) {
  const { state: s, play } = useGame();
  const cost = donationCost(s);
  const able = canDonate(s);
  return (
    <section aria-label="Charity">
      <h2>{name}</h2>
      <div className="button-row">
        <button className={able ? 'hot' : undefined} disabled={!able} onClick={() => play({ type: 'donate' })}>
          {s.stars ? `Donate ${money(cost)}` : 'Donate'}
        </button>
      </div>
      <p className="hint">{hint(s, cost)}</p>
    </section>
  );
}
