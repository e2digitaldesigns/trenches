import { RULES } from '../../game/config/rules';
import { TOWN, type Spot } from '../../game/config/town';
import { canDonate, donationCost } from '../../game/charity';
import { money } from '../../game/format';
import { hospitalQuote } from '../../game/hospital';
import { room } from '../../game/selectors';
import { churchCost, trainCost } from '../../game/town/town';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';

interface Props {
  spot: Spot;
  onOpen: OpenDialog;
}

const HIRE_LABELS = ['Look for runners', 'Look for drivers', 'Look for muscle', 'Look for a lawyer'];

/** One place in a borough and what you can do there. */
export function SpotRow({ spot, onOpen }: Props) {
  const { state: s, play } = useGame();
  const visit = (action: string) => play({ type: 'visit', spot: spot.id, action });
  const hire = spot.hires !== undefined && s.stage !== 'street' && (
    <button onClick={() => onOpen({ type: 'hire', tab: spot.hires })}>{HIRE_LABELS[spot.hires]}</button>
  );

  const actions = (() => {
    switch (spot.id) {
      case 'gym': {
        const cost = trainCost(s);
        const maxed = s.town.toughness >= TOWN.toughMax;
        return <button className="hot" disabled={maxed || s.cash < cost} onClick={() => visit('train')}>{maxed ? 'As tough as you get' : `Train for a day, ${money(cost)}`}</button>;
      }
      case 'pawn': return (
        <>
          <button disabled={s.cash < TOWN.gunBuy || s.guns >= RULES.maxGuns || room(s) < RULES.gunSpace} onClick={() => visit('buyGun')}>Buy a gun, {money(TOWN.gunBuy)}</button>
          <button disabled={!s.guns} onClick={() => visit('sellGun')}>Pawn a gun, {money(TOWN.gunSell)}</button>
        </>
      );
      case 'hospital': {
        const { points, cost } = hospitalQuote(s);
        return <button className={points > 0 ? 'hot' : undefined} disabled={points < 1} onClick={() => play({ type: 'heal' })}>{s.health >= RULES.health ? "You're healthy" : `Heal ${points} for ${money(cost)}`}</button>;
      }
      case 'barber': return <button disabled={s.cash < TOWN.haircut} onClick={() => visit('gossip')}>Get a haircut, {money(TOWN.haircut)}</button>;
      case 'charity': return <button disabled={!canDonate(s)} onClick={() => play({ type: 'donate' })}>{s.stars ? `Donate ${money(donationCost(s))}` : "You're not wanted"}</button>;
      case 'diner': {
        const able = s.rusk.met && !s.rusk.owned;
        return <button disabled={!able} onClick={() => visit('meet')}>{s.rusk.owned ? 'Rusk works for you' : s.rusk.met ? 'Ask Rusk to sit down' : "Rusk doesn't know you yet"}</button>;
      }
      case 'church': {
        const cost = churchCost(s);
        const wait = s.day < s.town.churchAgain;
        return <button disabled={wait || s.cash < cost} onClick={() => visit('give')}>{wait ? `Again on day ${s.town.churchAgain}` : `Give ${money(cost)}`}</button>;
      }
      default: return null;
    }
  })();

  return (
    <div className="spot">
      <b>{spot.name}</b>
      <small>{spot.about}{spot.id === 'gym' && ` Toughness ${s.town.toughness} of ${TOWN.toughMax}.`}</small>
      {(actions || hire) && <div className="button-row">{actions}{hire}</div>}
    </div>
  );
}
