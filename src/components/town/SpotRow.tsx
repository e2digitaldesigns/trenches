import { RULES } from '../../game/config/rules';
import { TOWN, type Spot } from '../../game/config/town';
import { donationCost } from '../../game/charity';
import { money } from '../../game/format';
import { careDiscount, hospitalQuote } from '../../game/hospital';
import { maxHealth, room } from '../../game/selectors';
import { bodegaAt, hasDeal, held, ownerDead } from '../../game/town/bodegas';
import { takeOverCost } from '../../game/town/bodegaDeals';
import { trainCost } from '../../game/town/town';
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
          <button disabled={!!s.town.vest || s.cash < TOWN.vest} onClick={() => visit('vest')}>{s.town.vest ? 'You have a vest' : `Bulletproof vest, ${money(TOWN.vest)}`}</button>
        </>
      );
      case 'hospital': {
        const { points, cost } = hospitalQuote(s);
        const noWing = !!s.town.wing || s.cash < TOWN.wing;
        return (
          <>
            <button className={points > 0 ? 'hot' : undefined} disabled={points < 1} onClick={() => play({ type: 'heal' })}>{s.health >= maxHealth(s) ? "You're healthy" : `Heal ${points} for ${money(cost)}`}</button>
            {s.town.wing
              ? <small>{s.town.wing === 'named' ? 'The wing with your name on it' : 'The wing you paid for quietly'} takes {careDiscount(s) * 100}% off your bills.</small>
              : <>
                  <button disabled={noWing} onClick={() => visit('quietWing')}>Pay for a wing quietly, {money(TOWN.wing)}</button>
                  <button disabled={noWing} onClick={() => visit('namedWing')}>Put your name on a wing, {money(TOWN.wing)}</button>
                  <small>Either way, hospital bills and doctors cost less from then on: {TOWN.wingQuiet * 100}% quietly, {TOWN.wingNamed * 100}% with your name on it. Your name also wins Harlem over, but the IRS and the cops will ask where the money came from.</small>
                </>}
          </>
        );
      }
      case 'barber': return <button disabled={s.cash < TOWN.haircut} onClick={() => visit('gossip')}>Get a haircut, {money(TOWN.haircut)}</button>;
      case 'charity': return <button disabled={!s.stars} onClick={() => onOpen({ type: 'gift', charity: true })}>{s.stars ? `Donate, they ask ${money(donationCost(s))}` : "You're not wanted"}</button>;
      case 'diner': {
        const able = s.rusk.met && !s.rusk.owned && !s.rusk.dead;
        return <button disabled={!able} onClick={() => visit('meet')}>{s.rusk.dead ? 'Rusk is dead' : s.rusk.owned ? 'Rusk works for you' : s.rusk.met ? 'Ask Rusk to sit down' : "Rusk doesn't know you yet"}</button>;
      }
      case 'bodega': {
        if (ownerDead(s)) return <button disabled={s.cash + s.bank < takeOverCost(s)} onClick={() => play({ type: 'bodegaDeal', action: 'takeOver' })}>Buy the store from his family, {money(takeOverCost(s))}</button>;
        const b = bodegaAt(s);
        return <button onClick={() => onOpen({ type: 'bodega' })}>{hasDeal(b) ? `The back room, ${held(b)} held` : 'Talk about the back room'}</button>;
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
