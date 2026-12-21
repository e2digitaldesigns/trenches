import { COMPANIES, companyById, TIPS, WALL } from '../config/wall';
import { LOTS } from '../config/estate';
import { say } from '../log';
import { chance, pick, spread } from '../rng';
import type { GameState, StockId, StockTip } from '../types';
import { shake } from './stocks';

function breakNews(s: GameState, stock: StockId, change: number, text: string) {
  shake(s, stock, change);
  s.wall.news = [{ stock, text, up: change > 0, until: s.day + WALL.newsShows }, ...s.wall.news.filter(n => n.stock !== stock)];
  say(s, text, change > 0 ? 'good' : 'bad');
}

function hearTip(s: GameState): StockTip {
  const company = pick(s, COMPANIES);
  const up = chance(s, 0.5);
  return { stock: company.id, change: spread(s, TIPS.change) * (up ? 1 : -1), text: pick(s, up ? company.good : company.bad), breaks: s.day + TIPS.days };
}

/** News breaks, and people in your clubs talk too much. */
export function newsDay(s: GameState) {
  s.wall.news = s.wall.news.filter(n => s.day <= n.until);
  const { tip } = s.wall;
  if (tip && s.day >= tip.breaks) {
    breakNews(s, tip.stock, tip.change, tip.text);
    s.wall.tip = null;
  } else if (chance(s, WALL.newsChance)) {
    const company = pick(s, COMPANIES);
    if (company.id !== tip?.stock) {
      const up = chance(s, 0.5);
      breakNews(s, company.id, spread(s, WALL.news) * (up ? 1 : -1), pick(s, up ? company.good : company.bad));
    }
  }
  const clubs = LOTS.filter(lot => lot.type === 'nightclub' && s.properties.some(p => p.lot === lot.id && !p.burned)).length;
  if (s.wall.tip || !chance(s, Math.min(TIPS.most, clubs * TIPS.perClub))) return;
  s.wall.tip = hearTip(s);
  s.notices.push({ type: 'stockTip', stock: s.wall.tip.stock });
  say(s, `Somebody at one of your clubs said too much about ${companyById(s.wall.tip.stock).name}.`, 'good');
}
