import { lotById } from '../config/estate';
import { IRS } from '../config/trouble';
import { RULES } from '../config/rules';
import { courtOdds, pickLawyer, wonCase } from '../crew/lawyer';
import { points } from '../crew/ratings';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { chance } from '../rng';
import { consigliereAtHome } from '../sitDowns/trip';
import type { Audit, GameState, Lawyer } from '../types';
import { lotOutput } from './estateDay';
import { loseLot } from './properties';

export const clampHeat = (n: number) => Math.max(0, Math.min(100, n));
export const changeHeat = (s: GameState, by: number) => { s.irs.heat = clampHeat(s.irs.heat + by); };

/** How bad it looks, in a word. */
export function irsMood(heat: number): string {
  if (heat < 15) return 'Quiet';
  if (heat < IRS.auditsAt) return 'Curious';
  if (heat < 70) return 'Digging';
  return 'Closing in';
}

/** Moves the meter by how the day's cleaning looked. Takes what each building cleaned. */
export function watchCleaning(s: GameState, washed: readonly { lot: string; amount: number }[]) {
  const total = washed.reduce((sum, w) => sum + w.amount, 0);
  const suspicion = total && washed.reduce((sum, { lot, amount }) => {
    const property = s.properties.find(p => p.lot === lot);
    const type = lotById(lot)?.type;
    return property && type ? sum + amount * IRS.risk[property.push] * IRS.attention[type] : sum;
  }, 0) / total;
  const tidy = 1 - points(consigliereAtHome(s)?.skill ?? 0) * IRS.tidiesPerSkill;
  changeHeat(s, suspicion * IRS.climbs * tidy - IRS.cools - s.irs.heat * IRS.forgets);
}

/** The building that looks worst from the outside. */
function suspect(s: GameState): string | undefined {
  const looks = (id: string) => {
    const p = s.properties.find(x => x.lot === id)!;
    return lotOutput(p).volume * IRS.risk[p.push] * IRS.attention[lotById(id)!.type];
  };
  return s.properties.filter(p => !p.burned).map(p => p.lot).sort((a, b) => looks(b) - looks(a))[0];
}

/** She introduces herself first, and audits you later. Returns true if she came by. */
export function doyleVisits(s: GameState): boolean {
  const { heat, met, nextVisit } = s.irs;
  if (!met) {
    if (heat < IRS.meetsAt) return false;
    s.irs.met = true;
    s.irs.nextVisit = s.day + IRS.gap;
    s.pending.push({ type: 'doyle' });
    return true;
  }
  if (s.day < nextVisit || !chance(s, Math.max(0, heat - IRS.auditsAt) * IRS.auditPerPoint)) return false;
  const lot = suspect(s);
  if (!lot) return false;
  s.irs.nextVisit = s.day + IRS.gap;
  const paid = s.properties.find(p => p.lot === lot)!.paid;
  s.pending.push({ type: 'audit', lot, owed: Math.round(s.bank * (IRS.owedBase + heat * IRS.owedPerPoint) + paid * IRS.owedBuilding), note: '' });
  return true;
}

export type AuditChoice = 'pay' | 'lawyer' | 'shred' | 'surrender' | 'bribe';

export const auditLawyerOdds = (lawyer: Lawyer) => courtOdds(lawyer, IRS.lawyerBase, IRS.lawyerPerSkill);

function payTaxes(s: GameState, amount: number) {
  const paid = Math.min(s.bank, amount);
  s.bank -= paid;
  book(s, 'taxes', -paid);
  return paid;
}

export function answerAudit(s: GameState, audit: Audit, choice: AuditChoice, lawyerId?: number): boolean {
  const lawyer = pickLawyer(s, lawyerId);
  const { lot, owed } = audit;
  const name = lotById(lot)?.name;
  if ((choice === 'pay' && s.bank < owed) || (choice === 'lawyer' && !lawyer) || (choice === 'bribe' && audit.note)) return false;
  if (choice === 'bribe') {
    // You only get to make this mistake once per visit.
    audit.note = `${IRS.agent} looked at the envelope, wrote something down, and asked if you'd like to continue.`;
    changeHeat(s, IRS.bribeHeats);
    return true;
  }
  s.pending.shift();
  s.record.audits++;
  switch (choice) {
    case 'pay':
      payTaxes(s, owed);
      changeHeat(s, -IRS.paidCools);
      say(s, `You paid ${IRS.agent} ${money(owed)} in back taxes. She thanked you.`);
      break;
    case 'lawyer':
      if (chance(s, auditLawyerOdds(lawyer!))) {
        wonCase(s, lawyer!);
        changeHeat(s, -IRS.lawyerCools);
        say(s, `${lawyer!.name} buried ${IRS.agent} in paperwork. You owe nothing.`, 'good');
      } else say(s, `${lawyer!.name} lost, and the bill went up. You paid ${money(payTaxes(s, Math.round(owed * IRS.lawyerLost)))}.`, 'bad');
      break;
    case 'shred':
      if (chance(s, IRS.shredOdds)) {
        changeHeat(s, -IRS.shredCools);
        say(s, `There was a small accident with the filing cabinets at ${name}. ${IRS.agent} left with nothing.`, 'good');
      } else {
        loseLot(s, lot);
        changeHeat(s, IRS.shredHeats);
        s.stars = Math.min(RULES.maxStars, s.stars + 1);
        say(s, `${IRS.agent} walked in while the shredder was running. The government owns ${name} now.`, 'bad');
      }
      break;
    case 'surrender':
      loseLot(s, lot);
      changeHeat(s, -IRS.surrenderCools);
      say(s, `You signed ${name} over to the government, and ${IRS.agent} closed the file. For now.`, 'bad');
  }
  return true;
}
