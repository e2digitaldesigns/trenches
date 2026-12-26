import { fireConsigliere, hireConsigliere } from './consigliere/hire';
import { answerArrest, type ArrestChoice } from './crew/arrests';
import { answerTheft, checkBooks, type TheftChoice } from './crew/books';
import { fireLawyer, hireLawyer } from './crew/lawyer';
import { answerLawyerCaught, type CaughtLawyerChoice } from './court/dirty';
import { goToCourt, type CourtMove } from './court/moves';
import { fireMuscle, hireMuscle, setGuard } from './crew/muscle';
import { coverPlace, fireDriver, hireDriver } from './crew/drivers';
import { assign, handOff, recall } from './crew/posts';
import { promote } from './crew/promotion';
import { buyRoom, fire, giveRaise, hire } from './crew/roster';
import { donate } from './charity';
import { endDay } from './estate/office';
import { answerFire, repair, type FireChoice } from './estate/fires';
import { answerAudit, type AuditChoice } from './estate/irs';
import { answerRivalOffer, buyFromRival, leanOnRival } from './estate/rival';
import { answerStrike, setRent, type StrikeChoice } from './estate/tenants';
import { buyLot, isBoss, sellLot, setFloor, setPush } from './estate/properties';
import { finish } from './finish';
import { answerFoundBag } from './foundBag';
import { answerFundraiser } from './fundraisers';
import { payGoons, runFromGoons, shootGoons } from './goons';
import { buyStashSpace, moveMoney, moveStash, type MoneyMove } from './homeBase';
import { heal } from './hospital';
import { answerOffer } from './offers';
import { answerCaught, answerMugging, answerRobbery, type CaughtChoice, type MuggingChoice, type PaybackChoice } from './payback';
import { bribeCops, callLawyer, runFromCops, shootCops, surrender, talkToCops } from './police';
import { answerRusk, makeUpWithRusk, payRuskLate, setRuskPay } from './rusk/answer';
import { answerSitDown, sendConsigliere } from './sitDowns/sitDown';
import { checkStage } from './stages';
import { moveBodega } from './town/bodegas';
import { bodegaDeal, type DealAction } from './town/bodegaDeals';
import { settleSetUp, type RatMove } from './town/rat';
import { makeRight, type MakeRight } from './town/wronged';
import { ruskDeal, type RuskDealMove } from './rusk/ruskDeal';
import { giveTo } from './town/causes';
import { visit } from './town/town';
import { buyOut, signDeal, toggleDealers } from './suppliers/deal';
import { order } from './suppliers/order';
import { answerDue, type DueChoice } from './suppliers/reckoning';
import { buy, drop, sell, tossGun } from './trade';
import { travel } from './travel';
import { callTie, cutTie, dropRunner, findRunner, payRunner, protectRunner, roughUpRunner } from './turf/informants';
import { askSource } from './turf/sources';
import { putMoneyOut, type AskAbout } from './turf/streetMoney';
import { answerTurf, believe, bringIn, hitCrew, makePeace, setCrewPrice, type TurfChoice } from './turf/turfMoves';
import { toggleManagers } from './wall/managers';
import { buyPaper, printCorrection, printTip, runStory } from './wall/paper';
import { answerSec, type SecChoice } from './wall/sec';
import { onWall } from './wall/stocks';
import { buyStock, sellStock } from './wall/trading';
import type { Ask } from './config/sitDowns';
import type { SpotId } from './config/town';
import type { GameState, GoodId, GuardPost, Pending, PlaceId, Push, Rent, SitDownWho, Source, StockId, StoryKind } from './types';

export type FreeMove =
  | { type: 'travel'; to: PlaceId }
  | { type: 'buy' | 'sell' | 'drop'; good: GoodId; qty: number }
  | { type: 'money'; kind: MoneyMove; amount: number }
  | { type: 'stash'; good: GoodId; dir: 'in' | 'out'; qty: number }
  | { type: 'tossGun' | 'buyStashSpace' | 'heal' | 'finish' }
  | { type: 'donate'; amount?: number }
  | { type: 'ruskPay'; paying: boolean; late?: boolean; makeUp?: boolean }
  | { type: 'visit'; spot: SpotId; action: string }
  | { type: 'give'; cause: string; amount: number }
  | { type: 'bodega'; good: GoodId; dir: 'in' | 'out'; qty: number }
  | ({ type: 'bodegaDeal' } & DealAction)
  | ({ type: 'rat' } & RatMove)
  | { type: 'makeRight'; how: MakeRight }
  | ({ type: 'ruskDeal' } & RuskDealMove);

export type CrewMove =
  | { type: 'hire' | 'fire' | 'raise' | 'recall' | 'checkBooks' | 'promote'; id: number }
  | { type: 'hireMuscle' | 'fireMuscle'; id: number }
  | { type: 'guard'; id: number; who: GuardPost }
  | { type: 'assign'; id: number; place: PlaceId; good: GoodId }
  | { type: 'hireDriver' | 'fireDriver'; id: number }
  | { type: 'coverPlace'; id: number; place: PlaceId | null }
  | { type: 'handOff'; id: number; qty: number }
  | { type: 'fireLawyer'; id: number }
  | ({ type: 'court' } & CourtMove)
  | { type: 'buyRoom' | 'hireLawyer' | 'hireConsigliere' | 'fireConsigliere' }
  | { type: 'takeTip'; index: number }
  | { type: 'sendConsigliere'; who: SitDownWho; ask: Ask }
  | { type: 'makePeace' | 'bringIn'; place: PlaceId }
  /** Pay around to find out about a crew, or why you lost to them. */
  | { type: 'streetMoney'; place: PlaceId; about: AskAbout; amount: number }
  /** Ask Rusk, your consigliere or the neighborhood about a crew. */
  | { type: 'askSource'; place: PlaceId; from: Source }
  /** Send a guard to find one of their runners, or put one on the runner you found. */
  | { type: 'findRunner' | 'protectRunner'; place: PlaceId; guard: number }
  /** Have somebody on your crew call the person they know there, or tell them to have nothing to do with them. */
  | { type: 'callTie'; place: PlaceId; person: number }
  | { type: 'cutTie'; person: number }
  | { type: 'payRunner' | 'roughUpRunner' | 'dropRunner'; place: PlaceId }
  /** Which report on a crew to go by. Null for the newest. */
  | { type: 'trustReport'; place: PlaceId; id: number | null }
  /** Without a list, everyone who's around goes. */
  | { type: 'hitCrew'; place: PlaceId; guards?: number[] }
  | { type: 'crewPrice'; place: PlaceId; price: Rent };

export type EstateMove =
  | { type: 'endDay' }
  | { type: 'buyLot' | 'sellLot'; lot: string }
  | { type: 'setPush'; lot: string; push: Push }
  | { type: 'setFloor'; amount: number }
  | { type: 'setRent'; lot: string; rent: Rent }
  | { type: 'repair' | 'buyFromRival' | 'leanOnRival'; lot: string };

export type SupplyMove =
  | { type: 'signDeal'; good: GoodId; size: number }
  | { type: 'order'; good: GoodId; qty: number }
  | { type: 'toggleDealers' | 'buyOut'; good: GoodId };

export type WallMove =
  | { type: 'buyStock' | 'sellStock'; stock: StockId; qty: number }
  | { type: 'runStory'; stock: StockId; kind: StoryKind }
  | { type: 'buyPaper' | 'printCorrection' | 'printTip' | 'toggleManagers' };

/** Answers to whatever is waiting on the player. */
export type Answer =
  | { type: 'offer'; yes: boolean }
  | { type: 'foundBag'; take: boolean }
  | { type: 'sitDown'; yes: boolean }
  | { type: 'cops'; choice: 'run' | 'shoot' | 'bribe' | 'surrender' | 'lawyer' | 'talk'; lawyer?: number }
  | { type: 'goons'; choice: 'pay' | 'run' | 'shoot' }
  | { type: 'mugging'; choice: MuggingChoice }
  | { type: 'robbery'; choice: PaybackChoice }
  | { type: 'caught'; choice: CaughtChoice }
  | { type: 'arrest'; choice: ArrestChoice; lawyer?: number }
  | { type: 'lawyerCaught'; choice: CaughtLawyerChoice; lawyer?: number }
  | { type: 'theft'; choice: TheftChoice }
  | { type: 'supplyDue'; choice: DueChoice }
  | { type: 'fundraiser'; yes: boolean; amount?: number }
  | { type: 'rivalOffer'; yes: boolean }
  | { type: 'audit'; choice: AuditChoice; lawyer?: number }
  | { type: 'sec'; choice: SecChoice; lawyer?: number }
  | { type: 'fireDamage'; choice: FireChoice }
  | { type: 'strike'; choice: StrikeChoice }
  | { type: 'turf'; choice: TurfChoice }
  | { type: 'rusk'; choice: string }
  | { type: 'continue' };

/** Everything a player can do. Moves are plain data, so a run can be recorded and replayed. */
export type Move = FreeMove | CrewMove | EstateMove | SupplyMove | WallMove | Answer;

function answer(s: GameState, waiting: Pending, move: Move): boolean {
  switch (waiting.type) {
    case 'cops':
      return move.type === 'cops' && (move.choice === 'lawyer' ? callLawyer(s, waiting, move.lawyer) : { run: runFromCops, shoot: shootCops, bribe: bribeCops, surrender, talk: talkToCops }[move.choice](s, waiting));
    case 'goons':
      return move.type === 'goons' && { pay: payGoons, run: runFromGoons, shoot: shootGoons }[move.choice](s, waiting);
    case 'mugging': return move.type === 'mugging' && answerMugging(s, waiting, move.choice);
    case 'robbery': return move.type === 'robbery' && answerRobbery(s, waiting, move.choice);
    case 'caught': return move.type === 'caught' && answerCaught(s, waiting, move.choice);
    case 'arrest': return move.type === 'arrest' && answerArrest(s, waiting, move.choice, move.lawyer);
    case 'lawyerCaught': return move.type === 'lawyerCaught' && answerLawyerCaught(s, waiting, move.choice, move.lawyer);
    case 'verdict': return move.type === 'court' && (move.action === 'call' || move.action === 'settle') && goToCourt(s, move);
    case 'theft': return move.type === 'theft' && answerTheft(s, waiting, move.choice);
    case 'sec': return move.type === 'sec' && answerSec(s, waiting, move.choice, move.lawyer);
    case 'audit': return move.type === 'audit' && answerAudit(s, waiting, move.choice, move.lawyer);
    case 'fire': return move.type === 'fireDamage' && answerFire(s, waiting, move.choice);
    case 'strike': return move.type === 'strike' && answerStrike(s, waiting, move.choice);
    case 'rivalOffer': return move.type === 'rivalOffer' && answerRivalOffer(s, waiting, move.yes);
    case 'fundraiser': return move.type === 'fundraiser' && answerFundraiser(s, waiting, move.yes, move.amount);
    case 'supplyDue': return move.type === 'supplyDue' && answerDue(s, waiting, move.choice);
    case 'foundBag': return move.type === 'foundBag' && answerFoundBag(s, waiting, move.take);
    case 'sitDown': return move.type === 'sitDown' && answerSitDown(s, waiting, move.yes);
    case 'turf': return move.type === 'turf' && answerTurf(s, waiting, move.choice);
    case 'rusk': return move.type === 'rusk' && answerRusk(s, waiting, move.choice);
    case 'doyle':
    case 'stage':
      if (move.type !== 'continue') return false;
      s.pending.shift();
      return true;
    default: return move.type === 'offer' && answerOffer(s, waiting, move.yes);
  }
}

/** Does what your consigliere suggested. */
function takeTip(s: GameState, index: number): boolean {
  const [tip] = s.tips.splice(index, 1);
  return tip?.move !== undefined && act(s, tip.move);
}

function manageCrew(s: GameState, move: Move): boolean {
  if (s.stage === 'street') return false;
  switch (move.type) {
    case 'hire': return hire(s, move.id);
    case 'fire': return fire(s, move.id);
    case 'raise': return giveRaise(s, move.id);
    case 'recall': return recall(s, move.id);
    case 'checkBooks': return checkBooks(s, move.id);
    case 'promote': return promote(s, move.id);
    case 'assign': return assign(s, move.id, move.place, move.good);
    case 'handOff': return handOff(s, move.id, move.qty);
    case 'hireDriver': return hireDriver(s, move.id);
    case 'fireDriver': return fireDriver(s, move.id);
    case 'coverPlace': return coverPlace(s, move.id, move.place);
    case 'buyRoom': return buyRoom(s);
    case 'hireMuscle': return hireMuscle(s, move.id);
    case 'fireMuscle': return fireMuscle(s, move.id);
    case 'hireLawyer': return hireLawyer(s);
    case 'fireLawyer': return fireLawyer(s, move.id);
    case 'court': return goToCourt(s, move);
    case 'hireConsigliere': return hireConsigliere(s);
    case 'fireConsigliere': return fireConsigliere(s);
    case 'sendConsigliere': return sendConsigliere(s, move.who, move.ask);
    case 'takeTip': return takeTip(s, move.index);
    case 'guard': return setGuard(s, move.id, move.who);
    case 'hitCrew': return hitCrew(s, move.place, move.guards);
    case 'makePeace': return makePeace(s, move.place);
    case 'bringIn': return bringIn(s, move.place);
    case 'streetMoney': return putMoneyOut(s, move.place, move.about, move.amount);
    case 'askSource': return askSource(s, move.place, move.from);
    case 'findRunner': return findRunner(s, move.place, move.guard);
    case 'protectRunner': return protectRunner(s, move.place, move.guard);
    case 'callTie': return callTie(s, move.place, move.person);
    case 'cutTie': return cutTie(s, move.person);
    case 'payRunner': return payRunner(s, move.place);
    case 'roughUpRunner': return roughUpRunner(s, move.place);
    case 'dropRunner': return dropRunner(s, move.place);
    case 'trustReport': return believe(s, move.place, move.id);
    case 'crewPrice': return setCrewPrice(s, move.place, move.price);
    default: return manageEstate(s, move);
  }
}

function manageEstate(s: GameState, move: Move): boolean {
  if (!isBoss(s)) return false;
  switch (move.type) {
    case 'endDay': return endDay(s);
    case 'buyLot': return buyLot(s, move.lot);
    case 'sellLot': return sellLot(s, move.lot);
    case 'setPush': return setPush(s, move.lot, move.push);
    case 'setFloor': return setFloor(s, move.amount);
    case 'setRent': return setRent(s, move.lot, move.rent);
    case 'repair': return repair(s, move.lot);
    case 'buyFromRival': return buyFromRival(s, move.lot);
    case 'leanOnRival': return leanOnRival(s, move.lot);
    default: return manageWall(s, move);
  }
}

function manageWall(s: GameState, move: Move): boolean {
  if (!onWall(s)) return false;
  switch (move.type) {
    case 'buyStock': return buyStock(s, move.stock, move.qty);
    case 'sellStock': return sellStock(s, move.stock, move.qty);
    case 'buyPaper': return buyPaper(s);
    case 'runStory': return runStory(s, move.stock, move.kind);
    case 'printCorrection': return printCorrection(s);
    case 'printTip': return printTip(s);
    case 'toggleManagers': return toggleManagers(s);
    default: return false; // an answer with nothing waiting
  }
}

function act(s: GameState, move: Move): boolean {
  switch (move.type) {
    case 'travel': return travel(s, move.to);
    case 'buy': return buy(s, move.good, move.qty);
    case 'sell': return sell(s, move.good, move.qty);
    case 'drop': return drop(s, move.good, move.qty);
    case 'money': return moveMoney(s, move.kind, move.amount);
    case 'stash': return moveStash(s, move.good, move.dir, move.qty);
    case 'tossGun': return tossGun(s);
    case 'buyStashSpace': return buyStashSpace(s);
    case 'heal': return heal(s);
    case 'donate': return donate(s, move.amount);
    case 'finish': return finish(s);
    case 'ruskPay': return move.makeUp ? makeUpWithRusk(s) : move.late ? payRuskLate(s) : setRuskPay(s, move.paying);
    case 'visit': return visit(s, move.spot, move.action);
    case 'give': return giveTo(s, move.cause, move.amount);
    case 'bodega': return moveBodega(s, move.good, move.dir, move.qty);
    case 'bodegaDeal': return bodegaDeal(s, move);
    case 'rat': return settleSetUp(s, move);
    case 'makeRight': return makeRight(s, move.how);
    case 'ruskDeal': return ruskDeal(s, move);
    case 'signDeal': return signDeal(s, move.good, move.size);
    case 'order': return order(s, move.good, move.qty);
    case 'toggleDealers': return toggleDealers(s, move.good);
    case 'buyOut': return buyOut(s, move.good);
    default: return manageCrew(s, move);
  }
}

/** Plays one move on a copy of the state. Returns null if the move isn't allowed. */
export function applyMove(state: GameState, move: Move): GameState | null {
  if (state.over) return null;
  const s = structuredClone(state);
  s.notices = [];
  const waiting = s.pending[0];
  if (!(waiting ? answer(s, waiting, move) : act(s, move))) return null;
  checkStage(s);
  return s;
}
