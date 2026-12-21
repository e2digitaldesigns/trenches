import { lotById } from '../config/estate';
import { RULES } from '../config/rules';
import { RENTS, TENANTS } from '../config/trouble';
import { strongest } from '../crew/muscle';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { chance } from '../rng';
import type { GameState, PlaceId, Property, Rent, Strike } from '../types';
import { baseRent } from './estateDay';
import { ownedLot } from './properties';

export const hasTenants = ({ lot }: Pick<Property, 'lot'>) => lotById(lot)?.type === 'apartments';

/** The neighborhood remembers how you treat people. It runs from -100 to 100. */
function changeGoodwill(s: GameState, lot: string, by: number) {
  const place: PlaceId | undefined = lotById(lot)?.place;
  if (place) s.goodwill[place] = Math.max(-100, Math.min(100, s.goodwill[place] + by));
}

export function tenantMood(mood: number): string {
  if (mood < TENANTS.strikesBelow) return 'furious';
  if (mood < 45) return 'unhappy';
  if (mood < 75) return 'fine';
  return 'happy';
}

/** Moods drift toward whatever the rent deserves. Returns true if somebody walked out. */
export function tenantsDay(s: GameState): boolean {
  let struck = false;
  for (const p of s.properties.filter(hasTenants)) {
    if (p.burned) continue;
    const target = RENTS[p.rent].mood;
    p.mood += Math.max(-TENANTS.drift, Math.min(TENANTS.drift, target - p.mood));
    changeGoodwill(s, p.lot, TENANTS.goodwill.perDay[p.rent]);
    if (struck || p.mood >= TENANTS.strikesBelow || s.day <= p.strikeUntil || !chance(s, TENANTS.strikeChance)) continue;
    s.pending.push({ type: 'strike', lot: p.lot });
    struck = true;
  }
  return struck;
}

export function setRent(s: GameState, id: string, rent: Rent): boolean {
  const p = ownedLot(s, id);
  if (!p || !hasTenants(p) || p.rent === rent || !(rent in RENTS)) return false;
  p.rent = rent;
  return true;
}

export type StrikeChoice = 'demands' | 'wait' | 'force';

export const demandCost = (p: Property) => Math.round(baseRent(p) * TENANTS.demandDays);

/** The tenants stopped paying. Give in, sit it out, or send somebody to knock on doors. */
export function answerStrike(s: GameState, { lot }: Strike, choice: StrikeChoice): boolean {
  const p = ownedLot(s, lot);
  if (!p) {
    s.pending.shift();
    return true;
  }
  const muscle = strongest(s);
  if ((choice === 'demands' && s.bank < demandCost(p)) || (choice === 'force' && !muscle)) return false;
  s.pending.shift();
  const name = lotById(lot)?.name;
  changeGoodwill(s, lot, TENANTS.goodwill[choice]);
  if (choice === 'demands') {
    const cost = demandCost(p);
    s.bank -= cost;
    book(s, 'buildings', -cost);
    Object.assign(p, { mood: TENANTS.demandMood, rent: 'fair' });
    say(s, `You fixed what the tenants at ${name} asked for, for ${money(cost)}. Rent is back to fair.`, 'good');
  } else if (choice === 'wait') {
    Object.assign(p, { mood: TENANTS.waitMood, strikeUntil: s.day + TENANTS.strikeDays });
    say(s, `Nobody at ${name} is paying rent. You're waiting them out until day ${p.strikeUntil}.`, 'bad');
  } else {
    p.mood = TENANTS.forceMood;
    p.strikeUntil = s.day + 1;
    s.stars = Math.min(RULES.maxStars, s.stars + 1);
    say(s, `${muscle!.name} knocked on every door at ${name}. They'll pay, but the whole neighborhood heard.`, 'bad');
  }
  return true;
}
