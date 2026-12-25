import { SUPPLY, supplierOf } from '../config/suppliers';
import { removeRunner, runners } from '../crew/members';
import { exposure } from '../crew/muscle';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect } from '../respect';
import { between, chance, pick, spread } from '../rng';
import type { GameState, Runner, Supply } from '../types';
import { exitFee } from './deal';

export function startWar(s: GameState, supply: Supply) {
  if (!supply.deal) return;
  const { contact, shameful } = supplierOf(supply.good);
  supply.war = { fee: Math.round(exitFee(supply.deal) * SUPPLY.peaceMarkup) };
  supply.deal = null;
  say(s, `You told ${contact} no. Now it's a war.`, 'bad');
  if (shameful) {
    changeRespect(s, 1, 'all');
    say(s, 'The street likes you a lot more for it.', 'good');
  }
  hit(s, supply);
}

/** They go for you, one of your runners, or what you bought from them. */
export function hit(s: GameState, { good }: Supply) {
  const { name, unit } = supplierOf(good);
  // Someone in a cell is out of reach.
  const locked = s.pending.map(p => (p.type === 'arrest' || p.type === 'theft' ? p.runner : null));
  const crew = runners(s).filter(r => !locked.includes(r.id));
  const targets: (() => string)[] = [() => shootYou(s, name)];
  if (crew.length) targets.push(() => shootRunner(s, pick(s, crew), name));
  if (s.stash[good]) {
    targets.push(() => {
      const lost = Math.max(1, Math.round(s.stash[good] * spread(s, SUPPLY.stashTaken)));
      s.stash[good] -= lost;
      book(s, 'stolen', -Math.round(lost * s.stashPaid[good]));
      return `${name} hit your stash and took ${lost} ${unit} back.`;
    });
  }
  const line = pick(s, targets)();
  say(s, line, 'bad');
  if (!s.over) s.notices.push({ type: 'supplierHit', good, line });
}

function shootYou(s: GameState, name: string): string {
  const guarded = exposure(s, 'you');
  const damage = Math.min(s.health, Math.round(between(s, ...SUPPLY.hurt) * guarded));
  s.health -= damage;
  if (!s.health) {
    s.pending = [];
    s.over = 'shot';
    return `${name} found you.`;
  }
  return `${name} found you. You lost ${damage} health.${guarded < 1 ? ' Your muscle kept it from being worse.' : ''}`;
}

function shootRunner(s: GameState, r: Runner, name: string): string {
  if (!chance(s, exposure(s, r.id))) return `${name} came for ${r.name}, but the muscle scared them off.`;
  const lost = r.post ? `${r.post.stock} ${supplierOf(r.post.good).unit}` : '';
  if (r.post) book(s, 'stolen', -Math.round(r.post.stock * r.post.paid));
  r.post = null;
  removeRunner(s, r);
  return `${name} killed ${r.name}${lost ? ` and took ${lost}` : ''}.`;
}
