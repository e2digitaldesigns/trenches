import { lotById, LOTS, PUSH_ORDER, type Lot } from '../config/estate';
import { IRS } from '../config/trouble';
import { lotOutput } from '../estate/estateDay';
import { canBuy, isBoss, lotPrice, ownedLot } from '../estate/properties';
import { shortMoney } from '../format';
import type { GameState, Property, Tip } from '../types';
import type { Answers } from './topics';

/** Dirty cash that's free to be cleaned. */
const spare = (s: GameState) => Math.max(0, s.cash - s.cashFloor);
const capacity = (s: GameState) => s.properties.reduce((sum, p) => sum + lotOutput(p).volume, 0);

/** The building you can afford that pays for itself fastest, against the slowest. */
export function aboutBuildings(s: GameState): Answers | null {
  if (!isBoss(s)) return null;
  // Cleaning only matters if there's more to clean than your places can take.
  const needsCleaning = spare(s) > capacity(s);
  const pays = (lot: Lot) => {
    const { rent, volume, fee } = lotOutput({ lot: lot.id, push: 'normal' });
    return (rent + (needsCleaning ? volume * (1 - fee) : 0)) / lotPrice(s, lot);
  };
  const options = LOTS.filter(lot => !ownedLot(s, lot.id) && canBuy(s, lot)).sort((a, b) => pays(b) - pays(a));
  const worst = options[options.length - 1];
  if (options.length < 2 || pays(worst) > pays(options[0]) * 0.8) return null;
  const tip = (lot: Lot): Tip => ({ text: `Buy ${lot.name} for ${shortMoney(lotPrice(s, lot))}. Of everything you can afford, I like it the most.`, move: { type: 'buyLot', lot: lot.id } });
  return { good: tip(options[0]), bad: tip(worst) };
}

/** Pushing harder cleans more but loses more, so it only helps when dirty cash is piling up. */
export function aboutPushing(s: GameState): Answers | null {
  if (!isBoss(s) || !s.properties.length) return null;
  const pilingUp = spare(s) > capacity(s) * 5;
  const runningLow = spare(s) < capacity(s) / 2;
  if (!pilingUp && !runningLow) return null;
  const level = (p: Property) => PUSH_ORDER.indexOf(p.push);
  const change = (by: 1 | -1): Tip | null => {
    const property = [...s.properties].sort((a, b) => lotOutput(b).volume - lotOutput(a).volume).find(p => PUSH_ORDER[level(p) + by]);
    if (!property) return null;
    const name = lotById(property.lot)!.name;
    return {
      text: by > 0 ? `Push ${name} harder. It should be cleaning more than it is.` : `Ease off at ${name}. You're losing too much on every dollar it cleans.`,
      move: { type: 'setPush', lot: property.lot, push: PUSH_ORDER[level(property) + by] },
    };
  };
  const [harder, easier] = [change(1), change(-1)];
  if (!harder || !easier) return null;
  return pilingUp ? { good: harder, bad: easier } : { good: easier, bad: harder };
}

/** The IRS cares about the places you push the hardest. */
export function aboutTaxes(s: GameState): Answers | null {
  const [pushed] = s.properties.filter(p => p.push !== 'low' && !p.burned).sort((a, b) => PUSH_ORDER.indexOf(b.push) - PUSH_ORDER.indexOf(a.push) || lotOutput(b).volume - lotOutput(a).volume);
  if (s.irs.heat < IRS.auditsAt || !pushed) return null;
  return {
    good: { text: `${IRS.agent} is getting close. Go easy at ${lotById(pushed.lot)!.name} until she loses interest.`, move: { type: 'setPush', lot: pushed.lot, push: 'low' } },
    bad: { text: `Don't worry about ${IRS.agent}. She has nothing, so keep things running the way they are.` },
  };
}
