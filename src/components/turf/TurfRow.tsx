import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { CREW_PRICES, TURF, rivalAt } from '../../game/config/turf';
import { percent, shortMoney } from '../../game/format';
import { canAskToJoin, cutOf, joinPrice, peacePrice } from '../../game/turf/turf';
import { isKnown } from '../../game/turf/guess';
import { canAskWhy } from '../../game/turf/streetMoney';
import type { PlaceId, Rent, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { SendConsigliere } from '../sitDowns/SendConsigliere';
import { StrengthLine } from './StrengthLine';

interface Props {
  place: PlaceId;
  turf: Turf;
  onOpen: OpenDialog;
}

const PRICES: readonly Rent[] = ['low', 'fair', 'high'];

/** One neighborhood's crew, and what you can do about them. */
export function TurfRow({ place, turf, onOpen }: Props) {
  const { state: s, play } = useGame();
  const rival = rivalAt(place)!;
  const where = placeById(place).name;
  const canHit = s.day >= turf.nextHit;

  const line = (() => {
    switch (turf.status) {
      case 'quiet': return `Runs ${where}. Put a runner on his corners and he'll want a word.`;
      case 'paying': return `You pay him ${percent(cutOf(place, turf))} of what your runners sell in ${where}${turf.cutDeal ? ` through day ${turf.cutDeal.until}, then ${percent(rival.toll)}` : ''}.`;
      case 'split': return `You split the corners in ${where}. Your runners there sell ${percent(1 - (turf.easySplit ? TURF.easySplit : TURF.split))} less.${turf.joinDeal ? ` Works for you for ${percent(turf.joinDeal.off)} less through day ${turf.joinDeal.until}.` : ''}`;
      case 'war': return `At war with you in ${where}. He undercuts your runners there, and can come for you anywhere.${turf.help ? ' His supplier sent people.' : turf.helpOn !== undefined && turf.help === undefined ? ' His supplier is sending people.' : ''}`;
      case 'gone': return `Finished. ${where} is yours.`;
      case 'joined': return s.day <= turf.jailedUntil
        ? `Works for you, but he's locked up through day ${turf.jailedUntil}.`
        : `Works for you, and buys ${goodById(rival.good).name.toLowerCase()} from your stash. ${turf.loyalty >= 60 ? 'Loyal' : turf.loyalty >= 35 ? 'Not too happy' : 'Ready to talk to the cops'}.`;
    }
  })();

  return (
    <div className={`turf${turf.status === 'war' ? ' war' : ''}`}>
      <button className="turf-name" onClick={() => onOpen({ type: 'crewProfile', place })}>{rival.boss}, {rival.crew}</button>
      <small>{line}</small>
      {turf.status !== 'gone' && turf.status !== 'joined' && (
        <StrengthLine turf={turf} />
      )}
      {turf.status === 'war' && (
        <div className="button-row">
          <button disabled={!canHit} onClick={() => onOpen({ type: 'hitCrew', place })}>{canHit ? 'Hit them' : 'Regrouping'}</button>
          <button disabled={s.cash < peacePrice(turf)} onClick={() => play({ type: 'makePeace', place })}>Make peace, {shortMoney(peacePrice(turf))}</button>
        </div>
      )}
      {(turf.status === 'paying' || turf.status === 'split') && (
        <div className="button-row">
          <button disabled={!canAskToJoin(s, turf) || s.cash < joinPrice(turf)} onClick={() => play({ type: 'bringIn', place })}>
            {canAskToJoin(s, turf) ? `Ask him to work for you, ${shortMoney(joinPrice(turf))}` : `Won't talk about it until day ${turf.joinAgain}`}
          </button>
          <button disabled={!canHit} onClick={() => onOpen({ type: 'hitCrew', place })}>Break the deal and hit them</button>
        </div>
      )}
      {!isKnown(turf) && <div className="button-row"><button onClick={() => onOpen({ type: 'crewProfile', place })}>{canAskWhy(s, turf) ? 'Find out why you lost' : 'Find out more'}</button></div>}
      <SendConsigliere who={place} onOpen={onOpen} />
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
