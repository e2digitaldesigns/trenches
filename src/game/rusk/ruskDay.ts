import { covers } from './rusk';
import { GOODS } from '../config/goods';
import { RUSK, type RuskScene } from '../config/rusk';
import { RIVALS } from '../config/turf';
import { checkArrest } from '../crew/arrests';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { between, chance, pick } from '../rng';
import { isEndless, worth } from '../selectors';
import type { GameState, PlaceId } from '../types';
import { buryRusk, moveRusk, onPayroll } from './rusk';

/** What Rusk does each day. */
export function ruskDay(s: GameState) {
  if (!isEndless(s) || s.over) return;
  const { rusk } = s;
  if (rusk.dead) {
    buryRusk(s); // older saves left some of his business open
    return;
  }
  if (!rusk.heard) {
    if (s.record.copStops > 0 && worth(s) >= RUSK.noticesAt) {
      rusk.heard = true;
      rusk.nextMeet = s.day + between(s, RUSK.firstMeet[0], RUSK.firstMeet[1]);
    }
    return;
  }
  if (onPayroll(s) && s.day % RUSK.payEvery === 0) payday(s);
  if (!rusk.owned && rusk.met && rusk.mood < RUSK.angryAt && chance(s, RUSK.revenge)) revenge(s);
  if (s.day >= rusk.nextMeet && !s.pending.some(p => p.type === 'rusk')) meet(s);
}

function payday(s: GameState) {
  const { pay } = s.rusk;
  if (s.rusk.freeWeeks) {
    s.rusk.freeWeeks--;
    say(s, 'Rusk let this payday slide. You did him a favor.');
    return;
  }
  if (s.cash + s.bank < pay) {
    moveRusk(s, { mood: -20 });
    s.rusk.owed = (s.rusk.owed ?? 0) + pay;
    say(s, `You couldn't pay Detective Rusk his ${money(pay)}. He noticed. You can still make it up.`, 'bad');
    return;
  }
  const fromCash = Math.min(s.cash, pay);
  s.cash -= fromCash;
  s.bank -= pay - fromCash;
  book(s, 'law', -pay);
  s.record.bribesPaid += pay;
  moveRusk(s, { leverage: 2 }); // every payment is one more thing on record
  if (covers(s, 'stars') && s.rusk.mood >= RUSK.starMood && s.stars > 0) {
    s.stars--;
    say(s, `You paid Detective Rusk ${money(pay)}, and a star came off your file.`);
  } else say(s, `You paid Detective Rusk ${money(pay)}.`);
}

/** He never says it was him. */
function revenge(s: GameState) {
  const stashed = GOODS.filter(g => s.stash[g.id] > 0);
  const posted = s.crew.filter(r => r.post && r.post.stock > 0);
  if (stashed.length && (!posted.length || chance(s, 0.5))) {
    let taken = 0;
    for (const g of stashed) {
      const n = Math.ceil(s.stash[g.id] * RUSK.raidShare);
      s.stash[g.id] -= n;
      book(s, 'law', -Math.round(n * s.stashPaid[g.id]));
      taken += n;
    }
    say(s, `Narcotics raided your stash in the Bronx and took ${taken}. Somebody tipped them off. You don't know who.`, 'bad');
    s.notices.push({ type: 'raid', line: `Narcotics hit your stash and took ${taken}. They knew exactly where to look. Who told them?` });
    return;
  }
  if (posted.length) {
    const r = pick(s, posted);
    const before = s.pending.length;
    checkArrest(s, r, true);
    if (s.pending.length > before || s.crew.length) say(s, `Somebody pointed the cops at ${r.name}.`, 'bad');
  }
}

const activeRivals = (s: GameState) => RIVALS.filter(r => !['gone', 'joined'].includes(s.turf[r.place]?.status ?? 'gone'));

/** Ask Rusk for a meeting at the diner. */
export function meetRusk(s: GameState): boolean {
  const { rusk } = s;
  if (!rusk.met || rusk.owned || rusk.dead || s.pending.some(p => p.type === 'rusk')) return false;
  meet(s);
  return s.pending.some(p => p.type === 'rusk');
}

/** Picks what he wants this time, from where things stand. */
function meet(s: GameState) {
  const { rusk } = s;
  rusk.nextMeet = s.day + between(s, RUSK.meetGap[0], RUSK.meetGap[1]);
  if (!rusk.met) {
    rusk.met = true;
    s.pending.push({ type: 'rusk', scene: 'intro' });
    return;
  }
  if (rusk.owned) return;
  if (rusk.leverage >= RUSK.flipAt) return void s.pending.push({ type: 'rusk', scene: 'flip' });
  if (rusk.leverage <= RUSK.squeezeAt && chance(s, 0.6)) return void s.pending.push({ type: 'rusk', scene: 'squeeze' });
  const rivals = activeRivals(s);
  // Paid not to, he doesn't come asking for favors.
  const favors = !covers(s, 'noFavors') || !s.rusk.services;
  const options: RuskScene[] = favors ? ['holdBag', 'promotion'] : [];
  if (onPayroll(s) && favors) options.push('double');
  if (rivals.length && favors) options.push('ratCrew');
  if (rusk.mood >= 40) options.push('wire');
  if (s.crew.some(r => r.post)) options.push('paperwork');
  if (!options.length) return;
  const scene = pick(s, options);
  const place: PlaceId | undefined = rivals.length ? pick(s, rivals).place : undefined;
  s.pending.push({ type: 'rusk', scene, place });
}
