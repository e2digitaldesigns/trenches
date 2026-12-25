import { maxHealth } from '../../game/selectors';
import { money } from '../../game/format';
import { hospitalQuote } from '../../game/hospital';
import { hasPerk } from '../../game/perks';
import { useGame } from '../../state/useGame';

export function HospitalPanel() {
  const { state: s, play } = useGame();
  const { each, points, cost } = hospitalQuote(s);
  const healthy = s.health >= maxHealth(s);

  const free = hasPerk(s, 'freeCare');
  let label = `Heal fully for ${free ? 'free' : money(cost)}`;
  if (healthy) label = 'Get treated';
  else if (points < 1) label = `You need ${money(each)}`;
  else if (s.health + points < maxHealth(s)) label = `Heal ${points} for ${money(cost)}`;

  return (
    <section aria-label="Hospital">
      <h2>Harlem hospital</h2>
      <div className="button-row">
        <button className={points > 0 ? 'hot' : undefined} disabled={points < 1} onClick={() => play({ type: 'heal' })}>{label}</button>
      </div>
      <p className="hint">{free ? 'Care is free for now, thanks to your donation.' : healthy ? "You're in perfect health." : `${money(each)} per health point today. The price goes up a little every day.`}</p>
    </section>
  );
}
