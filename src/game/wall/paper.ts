import { companyById, PAPER, WALL } from '../config/wall';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { spread } from '../rng';
import type { GameState, StockId, StoryKind } from '../types';
import { noteStory } from './sec';
import { onWall, shake } from './stocks';

const clampTrust = (n: number) => Math.max(0, Math.min(100, n));

export function buyPaper(s: GameState): boolean {
  if (!onWall(s) || s.wall.paper || s.bank < PAPER.price) return false;
  s.bank -= PAPER.price;
  book(s, 'media', -PAPER.price);
  s.wall.paper = { trust: PAPER.startTrust, nextStory: s.day };
  say(s, `You own ${PAPER.name} now. People believe what it says, for the moment.`, 'good');
  return true;
}

export const canPrint = (s: GameState) => s.wall.paper !== null && !s.wall.story && s.day >= s.wall.paper.nextStory;

/** Prints something that isn't true. It works as well as people trust the paper. */
export function runStory(s: GameState, stock: StockId, kind: StoryKind): boolean {
  const { paper } = s.wall;
  if (!paper || !canPrint(s)) return false;
  const company = companyById(stock);
  const power = spread(s, PAPER[kind]) * (paper.trust / 100) * (kind === 'smear' ? -1 : 1);
  noteStory(s, stock);
  s.wall.story = { stock, kind, effect: power, rivalEffect: -power * PAPER.rival, ends: s.day + PAPER.lasts };
  paper.trust = clampTrust(paper.trust - (kind === 'smear' ? PAPER.smearCosts : PAPER.puffCosts));
  paper.nextStory = s.day + PAPER.gap;
  say(s, `${PAPER.name}: "${company[kind]}"`, 'good');
  return true;
}

/** The truth gets out, and prices go back to about where they were. */
function endStory(s: GameState) {
  const { story } = s.wall;
  if (!story) return;
  if (story.kind === 'smear') s.wall.stocks[story.stock].fair *= 1 - PAPER.scar;
  s.wall.story = null;
}

/** Admitting it early wins back a little trust, and lets you pick the day the price comes back. */
export function printCorrection(s: GameState): boolean {
  const { paper, story } = s.wall;
  if (!paper || !story) return false;
  say(s, `${PAPER.name} printed a correction about ${companyById(story.stock).name} on page 34.`);
  endStory(s);
  paper.trust = clampTrust(paper.trust + PAPER.correctionEarns);
  return true;
}

/** Prints a real secret before anyone else has it. The change is smaller, but it's true, so it lasts. */
export function printTip(s: GameState): boolean {
  const { paper, tip } = s.wall;
  if (!paper || !tip || s.day < paper.nextStory) return false;
  noteStory(s, tip.stock, 0.5);
  shake(s, tip.stock, tip.change);
  s.wall.news = [{ stock: tip.stock, text: tip.text, up: tip.change > 0, until: s.day + WALL.newsShows }, ...s.wall.news.filter(n => n.stock !== tip.stock)];
  s.wall.tip = null;
  paper.trust = clampTrust(paper.trust + PAPER.truthEarns);
  paper.nextStory = s.day + PAPER.gap;
  say(s, `${PAPER.name} had it first: ${tip.text}`, 'good');
  return true;
}

export function paperDay(s: GameState) {
  const { paper, story } = s.wall;
  if (paper) {
    const income = Math.round((PAPER.income * paper.trust) / 100);
    s.bank += income;
    book(s, 'media', income);
    if (!story) paper.trust = clampTrust(paper.trust + PAPER.trustPerDay);
  }
  if (story && s.day >= story.ends) {
    say(s, `Reporters checked, and the story about ${companyById(story.stock).name} wasn't true. The price is coming back.`);
    endStory(s);
  }
}

export const paperIncome = (trust: number) => money(Math.round((PAPER.income * trust) / 100));
