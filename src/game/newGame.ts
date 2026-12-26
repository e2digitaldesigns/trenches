import { CREW } from './config/crew';
import { ESTATE } from './config/estate';
import { SHARK } from './config/people';
import { RATINGS } from './config/ratings';
import { RESPECT } from './config/respect';
import { RULES } from './config/rules';
import { money } from './format';
import { say } from './log';
import { rollPrices } from './market';
import { newStanding } from './respect';
import { newRusk } from './rusk/rusk';
import { newSitDowns } from './sitDowns/trip';
import { newStu } from './stu';
import { newTown } from './town/town';
import { newTurf } from './turf/turf';
import { newStocks } from './wall/stocks';
import type { Bag, DayReport, GameLength, GameState } from './types';

export const emptyBag = (): Bag => ({ coke: 0, heroin: 0, acid: 0, weed: 0, speed: 0, ludes: 0 });

export const emptyReport = (): DayReport => ({ route: 0, crew: 0, dealers: 0, wages: 0, rent: 0, washed: 0, cleaned: 0 });

export function newGame(days: GameLength, seed: number): GameState {
  const s: GameState = {
    days, stage: 'street', day: 1, at: 'bronx',
    cash: RULES.cash, bank: 0, debt: RULES.debt, space: RULES.space, guns: 0, health: RULES.health,
    stars: 0, respect: RESPECT.start, respectSince: 1, standing: newStanding(), grudge: 0, graceUntil: 0,
    bag: emptyBag(), stash: emptyBag(), stashSpace: 0, stashPaid: emptyBag(), paid: emptyBag(),
    prices: {}, flags: {}, market: { events: [], glut: emptyBag() }, log: [], pending: [], notices: [], over: null,
    record: { copFights: 0, copsDown: 0, goonFights: 0, beatings: 0, bribesPaid: 0, donated: 0, borrowed: 0, bailed: 0, abandoned: 0, examples: 0, paybacks: 0, dirtyFavors: 0, cleaned: 0, lotsBought: 0, audits: 0, crewHits: 0, crewsTaken: 0, copStops: 0, sold: emptyBag() },
    salesLog: { since: 1, days: [] },
    crew: [], candidates: [], muscle: [], muscleCandidates: [], lawyers: [], lawyerCandidate: null, courtCase: null, drivers: [], driverCandidates: [], scaredUntil: 0, consigliere: null, consigliereCandidate: null, sitDowns: newSitDowns(), tips: [], books: { today: {}, days: [] }, ratedTo: RATINGS.max, crewRoom: CREW.startRoom, lieutenant: null, nextRunnerId: 1,
    wall: { stocks: newStocks(), news: [], story: null, tip: null, trades: [], paper: null, sec: { heat: 0, met: false, nextVisit: 0 }, frozenUntil: 0, managers: false },
    properties: [], irs: { heat: 0, met: false, nextVisit: 0 }, rival: { lots: [], leanAgain: 0 }, goodwill: { bronx: 0, harlem: 0, park: 0, midtown: 0, brooklyn: 0, coney: 0 }, cashFloor: ESTATE.startFloor, tipped: false, report: emptyReport(), supplies: {}, turf: newTurf(seed), rusk: newRusk(), town: newTown(), stu: newStu(), perks: {}, nextAsk: 0,
    rng: seed | 0,
  };
  rollPrices(s, false);
  say(s, `${SHARK} fronted you ${money(RULES.debt)}. It grows 10% a day, so don't be slow.`);
  return s;
}
