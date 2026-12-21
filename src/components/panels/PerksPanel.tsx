import { FUNDRAISER_LIST } from '../../game/config/fundraisers';
import { isScared } from '../../game/respect';
import { useGame } from '../../state/useGame';
import './PerksPanel.css';

/** Shows up while a donation is still paying off. */
export function PerksPanel() {
  const { state: s } = useGame();
  const favors = FUNDRAISER_LIST.flatMap(({ id, perk }) => {
    const until = s.perks[id];
    return until === undefined ? [] : [{ id, perk, left: until - s.day }];
  });
  const active = isScared(s) ? [...favors, { id: 'scared', perk: 'Nobody dares steal from you', left: s.scaredUntil - s.day }] : favors;
  if (!active.length) return null;
  return (
    <section aria-label="Favors">
      <h2>Favors</h2>
      <ul className="perks">
        {active.map(({ id, perk, left }) => <li key={id}><b>{perk}</b><span>{left < 1 ? 'Last day' : `${left} ${left === 1 ? 'day' : 'days'} left`}</span></li>)}
      </ul>
    </section>
  );
}
