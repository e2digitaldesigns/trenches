import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { CREW_PRICES, rivalAt } from '../../game/config/turf';
import { shortMoney } from '../../game/format';
import { canJoin, hitOdds, joinPrice, peacePrice } from '../../game/turf/turf';
import { might } from '../../game/turf/might';
import type { PlaceId, Rent, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  place: PlaceId;
  turf: Turf;
}

const PRICES: readonly Rent[] = ['low', 'fair', 'high'];

/** One neighborhood's crew, and what you can do about them. */
export function TurfRow({ place, turf }: Props) {
  const { state: s, play } = useGame();
  const rival = rivalAt(place)!;
  const where = placeById(place).name;
  const odds = Math.round(hitOdds(s, turf) * 100);
  const hitLabel = `Hit them, ${odds}% chance`;
  const canHit = s.day >= turf.nextHit;

  const line = (() => {
    switch (turf.status) {
      case 'quiet': return `Runs ${where}. Put a runner on his corners and he'll want a word.`;
      case 'paying': return `You pay him ${Math.round(rival.toll * 100)}% of what your runners sell in ${where}.`;
      case 'split': return `You split the corners in ${where}. Your runners there sell less.`;
      case 'war': return `At war with you in ${where}. He undercuts your runners and goes after them.`;
      case 'gone': return `Finished. ${where} is yours.`;
      case 'joined': return s.day <= turf.jailedUntil
        ? `Works for you, but he's locked up through day ${turf.jailedUntil}.`
        : `Works for you, and buys ${goodById(rival.good).name.toLowerCase()} from your stash. ${turf.loyalty >= 60 ? 'Loyal' : turf.loyalty >= 35 ? 'Not too happy' : 'Ready to talk to the cops'}.`;
    }
  })();

  return (
    <div className={`turf${turf.status === 'war' ? ' war' : ''}`}>
      <b>{rival.boss}, {rival.crew}</b>
      <small>{line}</small>
      {turf.status !== 'gone' && turf.status !== 'joined' && (
        <>
          <progress max={100} value={turf.strength} aria-label={`How strong ${rival.crew} are`} />
          <small>Their strength {turf.strength}, yours {might(s)}</small>
        </>
      )}
      {turf.status === 'war' && (
        <div className="button-row">
          <button disabled={!canHit} onClick={() => play({ type: 'hitCrew', place })}>{canHit ? hitLabel : 'Regrouping'}</button>
          <button disabled={s.cash < peacePrice(turf)} onClick={() => play({ type: 'makePeace', place })}>Make peace, {shortMoney(peacePrice(turf))}</button>
        </div>
      )}
      {(turf.status === 'paying' || turf.status === 'split') && (
        <div className="button-row">
          <button className={canJoin(s, turf) ? 'hot' : undefined} disabled={!canJoin(s, turf) || s.cash < joinPrice(turf)} onClick={() => play({ type: 'bringIn', place })}>
            {canJoin(s, turf) ? `Bring him in, ${shortMoney(joinPrice(turf))}` : 'Too strong to bring in'}
          </button>
          <button disabled={!canHit} onClick={() => play({ type: 'hitCrew', place })}>Break the deal and hit them</button>
        </div>
      )}
      {turf.status === 'joined' && (
        <div className="pushes">
          {PRICES.map(price => (
            <button key={price} aria-pressed={turf.price === price} onClick={() => play({ type: 'crewPrice', place, price })}>
              <b>{CREW_PRICES[price].label}</b><small>{Math.round(CREW_PRICES[price].share * 100)}% of street</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
