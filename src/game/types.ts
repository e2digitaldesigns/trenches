import type { Ask } from './config/sitDowns';
import type { Wrong } from './config/wronged';
import type { RuskScene } from './config/rusk';
import type { RuskService } from './config/ruskDeal';
import type { Move } from './moves';

export type GoodId = 'coke' | 'heroin' | 'acid' | 'weed' | 'speed' | 'ludes';
export type PlaceId = 'bronx' | 'harlem' | 'park' | 'midtown' | 'brooklyn' | 'coney';
/** Days in a run. 0 is endless. */
export type GameLength = 30 | 90 | 0;
export type StageId = 'street' | 'crew' | 'estate' | 'wall';
export type StockId = 'kestrel' | 'harbor' | 'royal' | 'fizz' | 'vantek' | 'orbit';
/** A story that tears a company down, or one that flatters it. */
export type StoryKind = 'smear' | 'puff';
export type LotType = 'laundromat' | 'nightclub' | 'apartments' | 'builder';
export type Push = 'low' | 'normal' | 'high';
export type Rent = 'low' | 'fair' | 'high';
export type Tone = '' | 'good' | 'bad';
export type Bag = Record<GoodId, number>;

export interface LogEntry {
  day: number;
  text: string;
  tone: Tone;
}

export interface CopEncounter {
  type: 'cops';
  dirty: boolean;
  deputies: number;
  note: string;
  fired: boolean;
  refused: boolean;
  /** Endless games: you tried to talk, or ran, already. */
  talked?: boolean;
  ran?: boolean;
}

export interface GoonEncounter {
  type: 'goons';
  count: number;
  note: string;
  fired: boolean;
}

/** A bag somebody ditched. Take it or leave it. */
export interface FoundBag {
  type: 'foundBag';
  good: GoodId;
  count: number;
}

export interface Offer {
  type: 'coat' | 'gun' | 'doctor';
  price: number;
}

export interface Post {
  place: PlaceId;
  good: GoodId;
  /** Product they're holding, and what it cost you each on average. */
  stock: number;
  paid: number;
}

/** How good someone could get, and what a scout thinks. Players only hear the scout's opinion. */
export interface Prospects {
  potential: number;
  scouted: number;
}

/** How somebody on your crew knows somebody in another one, closest first. */
export type TieKind = 'brother' | 'cousin' | 'friend' | 'school';

/** Somebody one of your people knows in a rival crew. */
export interface Tie {
  place: PlaceId;
  name: string;
  how: TieKind;
  /** It works both ways: they've been asking your person about you, and passing it on. Players never see this. */
  leaks?: boolean;
  /** You've been told that somebody is talking. */
  told?: boolean;
}

/** Everyone who works for you knows people. */
export interface Connected {
  /** Who they know, from 1 to 100. */
  connections: number;
  /** Somebody in a rival crew, or null. */
  knows?: Tie | null;
}

/** What runners, drivers and muscle have in common. Ratings run from 1 to 100. */
export interface Talent extends Prospects, Connected {
  /** Smart people spot undercovers, dodge the cops and know when not to swing. */
  smarts: number;
  /** Keeps cool when things go wrong. */
  nerve: number;
  /** The borough they grew up in. */
  home: PlaceId;
  /** A borough where somebody still has it in for them. */
  beef?: PlaceId | null;
}

export interface Candidate extends Talent {
  id: number;
  name: string;
  skill: number;
  /** Their percentage of what they sell, from 0 to 1. */
  share: number;
  /** 0 to 100. Players never see this. */
  loyalty: number;
}

export interface Runner extends Candidate {
  hiredOn: number;
  /** How the street sees them, from 0 to 5. */
  rep: number;
  post: Post | null;
  /** What they said they made on recent days, newest first. */
  reports: number[];
  /** What they should have made on each of those days. */
  goals: number[];
  /** Days they hit their goal. Saves from before this counted don't have it. */
  goodDays?: number;
  /** The day they last got arrested, if they ever were. */
  lastArrest?: number;
  /** Taken from you since you last checked. Players never see this. */
  skimmed: number;
}

/** Moves product from the stash to the crew. */
export interface Driver extends Talent {
  id: number;
  name: string;
  skill: number;
  wage: number;
  /** The borough they look after before anyone else. */
  covers?: PlaceId | null;
}

/** Who a guard is protecting: you, a runner or driver by id, or nobody yet. */
export type GuardPost = 'you' | number | null;

export interface MuscleCandidate extends Talent {
  id: number;
  name: string;
  strength: number;
  wage: number;
}

export interface Guard extends MuscleCandidate {
  guards: GuardPost;
  /** Out fighting a crew, or finding somebody to talk to, until this day. They aren't guarding anyone. */
  awayUntil?: number;
  /** Protecting a runner who talks to you, in the crew that runs this borough. They can't do anything else. */
  watching?: PlaceId;
}

/** A runner got picked up. */
export interface Arrest {
  type: 'arrest';
  runner: number;
  bail: number;
  /** What the cops took off them, at street prices. */
  seized: number;
  units?: number;
  /** What each one cost you. */
  cost?: number;
  lawyerTried: boolean;
}

export type LawyerType = 'criminal';

export interface Lawyer extends Prospects, Connected {
  id: number;
  name: string;
  type: LawyerType;
  /** How often they win. */
  skill: number;
  /** High won't do anything shady, and low will do whatever you pay for. */
  ethics: number;
  wage: number;
}

/** One of your lawyers got caught doing something for you. */
export interface LawyerCaught {
  type: 'lawyerCaught';
  lawyer: Lawyer;
}

/** You were convicted, and the fine is due. */
export interface Verdict {
  type: 'verdict';
}

/** The city against you. */
export interface CourtCase {
  since: number;
  /** The day it puts another star on you, and the day your lawyer gets another try. */
  nextStar: number;
  nextTry: number;
  losses: number;
  /** Who's fighting it. Missing means whoever is best. */
  lawyer?: number;
  /** Politicians you've called about the fine, and the share each took off. 0 means they didn't come through. */
  calls: Partial<Record<string, number>>;
}

/** How a politician you gave money to feels about it. */
export interface Favor {
  /** The day you last gave, and whether it was what they asked for. */
  on: number;
  met: boolean;
  /** You've called it in since. */
  used?: boolean;
  /** They let you down, and they know it. */
  owes?: boolean;
}

/** You checked a runner's books and found money missing. */
export interface Theft {
  type: 'theft';
  runner: number;
  amount: number;
}

export interface StageNews {
  type: 'stage';
  stage: StageId;
}

/** Somebody wants your money, and you still have it. */
export interface Mugging {
  type: 'mugging';
  demand: number;
}

/** Somebody robbed you or one of your runners, and the street is watching what you do about it. */
export interface Robbery {
  type: 'robbery';
  /** The runner or driver who got robbed, or null if it was you. */
  victim: number | null;
  /** The runner a driver was on the way to. */
  to?: number;
  /** Cash, or what the product was worth on the street. */
  lost: number;
  good?: GoodId;
  units?: number;
  /** What each one cost you. */
  cost?: number;
}

/** The tax agent introduces herself. */
export interface DoyleVisit {
  type: 'doyle';
}

/** The SEC has questions about your trades. */
export interface SecVisit {
  type: 'sec';
  fine: number;
  /** You haven't met him before. */
  first: boolean;
}

/** She's going through the books of one building. */
export interface Audit {
  type: 'audit';
  lot: string;
  owed: number;
  /** Set once you've tried to bribe her. */
  note: string;
}

export interface Fire {
  type: 'fire';
  lot: string;
  cause: string;
}

/** Tenants stopped paying rent. */
export interface Strike {
  type: 'strike';
  lot: string;
}

/** The other developer wants one of your buildings. */
export interface RivalOffer {
  type: 'rivalOffer';
  lot: string;
  price: number;
}

/** You got your things back, and you have the thief. */
export interface Caught {
  type: 'caught';
  victim: number | null;
}

/** The month ended and you didn't buy enough. */
export interface SupplyDue {
  type: 'supplyDue';
  good: GoodId;
  missing: number;
}

/** Something good that lasts a few days, from a donation. */
export type PerkId = 'freeCare' | 'noCops' | 'noRobberies' | 'respect' | 'party' | 'crewBoost';

/** Somebody in the neighborhood wants a donation. */
export interface FundraiserAsk {
  type: 'fundraiser';
  id: PerkId;
  price: number;
}

/** A rival boss wants a word about your runner on his corners. */
export interface TurfMeeting {
  type: 'turf';
  place: PlaceId;
}

/** Something off a price, from 0 to 1, through a day. */
export interface TimedDeal {
  off: number;
  until: number;
}

/** Someone your consigliere can sit down with: a rival boss by borough, or a supplier by product. */
export type SitDownWho = PlaceId | GoodId;

/** Your consigliere came home with an offer. */
export interface SitDownOffer {
  type: 'sitDown';
  who: SitDownWho;
  ask: Ask;
  /** Everything you asked for, or meeting you halfway. */
  size: 'full' | 'half';
}

/** Where you stand with the crew that runs a neighborhood. */
export interface Turf {
  /** Quiet until you put a runner on their corners. Gone once you've taken them out. */
  status: 'quiet' | 'paying' | 'split' | 'war' | 'gone' | 'joined';
  /** How strong they really are. There's no top. Hitting them wears it down. Players see a guess, from turf/guess.ts. */
  strength: number;
  /** What they started the game with. */
  start: number;
  /** What they make in a week, on a normal week. */
  weekly: number;
  /** How many weeks of that their boss wants to come work for you. Rolled once, and players never see it. */
  weeks: number;
  /** Share of that they're losing right now, because you keep hitting them. */
  slump: number;
  /** Strength their supplier can send in a war. Players never meet these suppliers. */
  backup: number;
  /** Everything you've been told or seen about them, newest first. Nothing in here says which ones are wrong. */
  reports?: CrewReport[];
  /** The report you're going by. It stays until you switch, it gets too old or you beat them. Without one, it's the newest. */
  trusted?: number;
  /** Money you put on the street about them, and the first day you can do it again. */
  asking?: StreetOffer;
  askAgain?: number;
  /** People you asked about them, and the first day the neighborhood will talk again. */
  asked?: Partial<Record<Source, Asked>>;
  hoodAgain?: number;
  /** The last fight you lost to them, and money you put up to find out why. */
  lost?: LostFight;
  askingWhy?: StreetOffer;
  /** The guard who's out finding one of their runners, the runner who talks to you, and the first day you can find another. */
  looking?: Looking;
  informant?: Informant;
  runnerAgain?: number;
  /** They found out you roughed up one of theirs, and they come for you on this day. */
  angryOn?: number;
  /** He turned you down when you were this strong, so he's stronger than that. */
  above?: number;
  /** A war from before strength was hidden. You see the real numbers until it's over. */
  open?: boolean;
  /** He said no to working for you, and won't talk about it before this day. */
  joinAgain?: number;
  /** Once they work for you, from 0 to 100. Low loyalty means they buy less and talk when arrested. */
  loyalty: number;
  /** What they pay for your product once they work for you. */
  price: Rent;
  /** You've been at war with them. They remember. */
  warred: boolean;
  /** Out of business through this day. */
  jailedUntil: number;
  /** You can't hit them again before this day. */
  nextHit: number;
  /** A share off their cut, or off the price to bring them in, through a day. Your consigliere got it for you. */
  cutDeal?: TimedDeal;
  joinDeal?: TimedDeal;
  /** Your consigliere arranged the split, so it costs you fewer customers. */
  easySplit?: boolean;
  /** The day their supplier's people show up, once they've called for help in this war. */
  helpOn?: number;
  /** Strength their supplier's people add. You have to get through them first. */
  help?: number;
  /** What you think is left of them, if you've had a look. */
  helpGuess?: Range;
}

/** Lowest and highest it could be, as far as you know. */
export type Range = readonly [low: number, high: number];

/** Somebody's word on a crew. */
/** People you can ask about a crew: Detective Rusk, your consigliere, or whoever lives on their blocks. */
export type Source = 'rusk' | 'consigliere' | 'hood';

/** How good an answer is: how far a range goes either side, the same for what they make as a share, and how often it's right. */
export interface Quality {
  half: number;
  incomeHalf: number;
  truth: number;
}

/** Somebody you asked who hasn't got back to you. How good the answer is was settled the day you asked. */
export interface Asked {
  who: string;
  due: number;
  got: Quality;
  /** What they'll tell you besides strength. */
  income?: boolean;
  backup?: boolean;
  /** He's angry with you, so when he's wrong it's on purpose. */
  lying?: boolean;
  opinion?: SecondOpinion;
}

/** A guard you sent to talk to one of a crew's runners. */
export interface Looking {
  guard: number;
  due: number;
}

/** A runner in a rival crew who talks to you. */
export interface Informant {
  name: string;
  /** The person on your crew they know, and how. They answer to them, so it ends if that person leaves. */
  through?: number;
  how?: TieKind;
  /** The last day they told you something. Until then, nobody has a reason to suspect them. */
  talked?: number;
  /** You paid them, and they'll talk on this day. */
  paid?: number;
  /** With a guard on them, the next day they'll talk. */
  next?: number;
  /** Their boss found out and tells them what to say. What he claims, as a share of the truth, so it always agrees with itself. Players never see this. */
  fed?: { strength: number; income: number; backup: number };
}

/** What your consigliere's own source thinks of your informant. It can be wrong. */
export interface SecondOpinion {
  name: string;
  trust: boolean;
}

export interface CrewReport {
  id: number;
  /** Your own people after a win, somebody you paid, somebody who saw you lose, somebody you asked, or one of their runners, talking freely or not. */
  from: 'fight' | 'street' | 'loss' | 'runner' | 'rough' | Source;
  who: string;
  /** The day you heard it, and the day it's about. */
  day: number;
  about: number;
  strength?: Range;
  /** What they make in a week. */
  income?: Range;
  /** What their supplier can send. */
  backup?: Range;
  /** What was left of their supplier's people after you beat some of them. */
  left?: Range;
  why?: LossReason;
  opinion?: SecondOpinion;
  /** You've beaten them since, so their strength isn't this anymore. */
  beaten?: boolean;
}

/** They had more people than you thought, more than you sent, their supplier's people were there, or you got unlucky. */
export type LossReason = 'surprise' | 'bigger' | 'help' | 'luck';

/** Money on the street. Size is how it compares with a serious offer. */
export interface StreetOffer {
  size: number;
  due: number;
}

/** What you were up against the last time you lost. */
export interface LostFight {
  day: number;
  strength: number;
  help: number;
  yours: number;
  /** What you thought you were up against. */
  thought: Range | null;
  beaten?: boolean;
}

/** Detective Rusk wants something. */
export interface RuskMeeting {
  type: 'rusk';
  scene: RuskScene;
  /** The rival crew he's asking about, if any. */
  place?: PlaceId;
}

/** Product a bodega owner is holding for you, what it cost, and the day narcotics will hit it if you've been warned. */
export interface Bodega {
  stock: Bag;
  paid: Bag;
  raidOn: number;
  /** You shook on it. Bodegas used before deals existed count as a deal. */
  deal?: boolean;
  /** The store is yours. */
  mine?: boolean;
  /** The terms you agreed: spaces, a weekly price and his cut of what you leave. */
  room?: number;
  rent?: number;
  cut?: number;
  rentDue?: number;
  /** Rent you missed. He holds your product until you pay. */
  owed?: number;
  /** 0 to 100. */
  trust?: number;
  /** A deal you're still talking over. */
  talk?: BodegaTalk;
  /** He won't talk to you before this day. */
  walkedUntil?: number;
}

/** Somebody tipped off narcotics when you dropped off at a bodega. */
export interface SetUp {
  place: PlaceId;
  day: number;
  /** What the product you lost cost you. */
  loss: number;
  culprit: 'rusk' | 'owner';
  /** Who asking around pointed to. Not always right. */
  suspect?: 'rusk' | 'owner';
  /** The name you paid for, and the day it reaches you. The street takes a few days to talk. */
  lead?: 'rusk' | 'owner';
  leadOn?: number;
}

/** A bodega owner you hurt for something he didn't do. */
export interface Wronged {
  place: PlaceId;
  /** When you were set up, and what it cost you. */
  day: number;
  loss: number;
  how: Wrong;
  /** The day he stops waiting for you to make it right. */
  until: number;
}

export interface BodegaTalk {
  room: number;
  /** What he asked first, and what's on the table now. */
  askRent: number;
  askCut: number;
  rent: number;
  cut: number;
  /** The worst deal he'll take, as a share of his first ask. You don't see it. */
  floor: number;
  tries: number;
}

/** Where you stand with the dirty cop. */
export interface RuskState {
  /** He's heard your name, and has met you. */
  heard: boolean;
  met: boolean;
  /** -100: he owns you. 100: you own him. */
  leverage: number;
  /** 0 is angry, 100 is happy. */
  mood: number;
  /** What you pay him every payday, or 0 if he's not on your payroll. */
  pay: number;
  nextMeet: number;
  /** He's keeping narcotics off your runners through this day. */
  coverUntil: number;
  /** You have enough on him that he works for you. */
  owned: boolean;
  /** Somebody had him killed. */
  dead?: boolean;
  /** What you pay him for. Older saves, which never chose, get all of it. */
  services?: RuskService[];
  /** Terms you're still talking over. */
  talk?: { services: RuskService[]; ask: number; floor: number; tries: number };
  /** He won't talk terms before this day. */
  sulkUntil?: number;
  /** Paydays he's letting slide, for favors you did him. */
  freeWeeks?: number;
  /** A payment you missed, which you can still make up. */
  owed?: number;
}

export type Pending = SitDownOffer | FoundBag | RuskMeeting | TurfMeeting | DoyleVisit | SecVisit | Audit | Fire | Strike | RivalOffer | FundraiserAsk | Caught | CopEncounter | GoonEncounter | Offer | Mugging | Robbery | Arrest | LawyerCaught | Verdict | Theft | StageNews | SupplyDue;

/** What you agreed to buy straight from the source. */
export interface SupplyDeal {
  good: GoodId;
  /** 0 is small, 2 is large. */
  size: number;
  endsOn: number;
  /** Bought this month. */
  bought: number;
  /** Still owed from last month. */
  owed: number;
  /** Whether other dealers can buy it from your stash. */
  dealers: boolean;
  /** A share off every order, through a day. */
  discount?: TimedDeal;
  /** They already gave you extra days this month. */
  stretched?: boolean;
}

/** Where you stand with a supplier who has called you. */
export interface Supply {
  good: GoodId;
  deal: SupplyDeal | null;
  /** Set after you refuse to pay. The fee ends it. */
  war: { fee: number } | null;
  /** They won't deal with you before this day. */
  awayUntil: number;
  /** You've ordered from them before, so orders take a day now. */
  ordered?: boolean;
}

export interface Property {
  /** Lot id. */
  lot: string;
  paid: number;
  push: Push;
  /** What tenants pay. Apartment buildings only. */
  rent: Rent;
  /** How the tenants feel, from 0 to 100. */
  mood: number;
  /** Nobody pays rent through this day. */
  strikeUntil: number;
  /** Being repaired through this day. */
  closedUntil: number;
  /** Burned down, and not fixed yet. */
  burned: boolean;
}

/** Where the money came from and went during the last day. */
export interface DayReport {
  route: number;
  crew: number;
  /** What other dealers paid you. */
  dealers: number;
  wages: number;
  rent: number;
  /** Dirty money that went in, and clean money that came out. */
  washed: number;
  cleaned: number;
}

/** Something that just happened to the player. Nothing to decide, but worth seeing. */
export type Notice =
  | { type: 'mugged'; lost: number }
  | { type: 'bankTip' }
  | { type: 'booksClean'; name: string }
  | { type: 'supplierCall'; good: GoodId }
  | { type: 'supplierHit'; good: GoodId; line: string }
  | { type: 'found'; good: GoodId; count: number }
  | { type: 'freed'; line: string }
  | { type: 'sitDown'; title: string; line: string }
  | { type: 'court'; good: boolean; title: string; line: string }
  | { type: 'protected'; line: string }
  | { type: 'payback'; won: boolean; line: string }
  | { type: 'runnerQuit'; name: string; taken: string }
  /** An older save moved to paying the crew a percentage. */
  | { type: 'newCrewRules' }
  | { type: 'rivalBought'; lot: string }
  | { type: 'stockTip'; stock: StockId }
  | { type: 'turfHit' | 'turfHelp' | 'crewArrest' | 'joinRefused' | 'crewTalk' | 'pulledOver'; line: string }
  /** Something happened with a runner who talks to you, or one you protect told you something. */
  | { type: 'informant'; title: string; line: string }
  | { type: 'informantTalk'; line: string }
  | { type: 'copStop' }
  | { type: 'raid'; line: string }
  | { type: 'wrongPerson'; line: string };

/** What sold of one drug in one day, by you, the crew and the dealers who buy from you. */
export interface DaySales {
  day: number;
  good: GoodId;
  units: number;
  /** What the buyers paid, before anybody's cut. */
  made: number;
}

/** Recent sales. Older saves only have them from the day they were updated. */
/** A price you saw on the street. */
export interface PriceSeen {
  day: number;
  at: PlaceId;
  price: number;
}

export interface SalesLog {
  since: number;
  days: DaySales[];
}

/** What the player has done so far. Later stages look back at this. */
export interface PlayerRecord {
  copFights: number;
  copsDown: number;
  goonFights: number;
  beatings: number;
  bribesPaid: number;
  donated: number;
  borrowed: number;
  bailed: number;
  abandoned: number;
  examples: number;
  paybacks: number;
  /** Arrests the dirty cop made disappear. He's keeping count. */
  dirtyFavors: number;
  /** Clean money your businesses have made you. */
  cleaned: number;
  lotsBought: number;
  audits: number;
  /** Times you sent muscle after a rival crew, and crews you finished. */
  crewHits: number;
  /** Times the regular cops stopped you. That's how the dirty one hears your name. */
  copStops: number;
  crewsTaken: number;
  /** Everything you and the crew have sold, by drug. */
  sold: Bag;
  /** People your side has killed. Later stages remember. */
  kills?: number;
  /** Bodegas that are yours now. */
  shops?: PlaceId[];
  /** A dead bodega owner never holds for you again. */
  deadOwners?: PlaceId[];
}

/** Something in the news that's moving prices. */
export interface MarketEvent {
  /** Id in MARKET_NEWS. */
  id: string;
  /** Supply or demand compared to normal, at its strongest. */
  change: number;
  days: number;
  left: number;
}

/** One kind of money made or spent. */
export type LedgerLine =
  | 'sales' | 'crew' | 'commission' | 'route' | 'dealers' | 'rent' | 'loot'
  | 'turf' | 'wages' | 'lieutenant' | 'consigliere' | 'muscle' | 'interest' | 'stolen' | 'law' | 'suppliers' | 'cleaning' | 'taxes' | 'stocks' | 'media' | 'fines' | 'buildings' | 'gear' | 'health' | 'donations';
/** Money made is above zero, and money spent is below. */
export type Ledger = Partial<Record<LedgerLine, number>>;

export interface Stock {
  /** What the company is really worth. */
  fair: number;
  /** Day-to-day noise and your own trading, both as powers of e. */
  wobble: number;
  push: number;
  shares: number;
  /** Average price you paid. */
  paid: number;
  /** Closing prices, newest first. */
  history: number[];
}

/** Something your paper printed that isn't true. */
export interface Story {
  stock: StockId;
  kind: StoryKind;
  effect: number;
  rivalEffect: number;
  /** Day it falls apart by itself. */
  ends: number;
}

/** A true secret that nobody else knows yet. */
export interface StockTip {
  stock: StockId;
  change: number;
  text: string;
  /** Day everyone finds out. */
  breaks: number;
}

export interface WallStreet {
  stocks: Record<StockId, Stock>;
  /** True news worth showing, newest first. */
  news: { stock: StockId; text: string; up: boolean; until: number }[];
  story: Story | null;
  tip: StockTip | null;
  /** Your trades over the last few days. */
  trades: { stock: StockId; value: number; day: number }[];
  /** How far people trust your newspaper, from 0 to 100, and when it can print again. */
  paper: { trust: number; nextStory: number } | null;
  sec: { heat: number; met: boolean; nextVisit: number };
  frozenUntil: number;
  /** Someone else runs the buildings. */
  managers: boolean;
}

/** Your top adviser. */
export interface Consigliere extends Connected {
  id: number;
  name: string;
  skill: number;
  /** The day they last got better, or started. */
  since?: number;
}

/** A piece of advice, and the move that follows it if there is one. */
export interface Tip {
  text: string;
  move?: Move;
}

export interface GameState {
  days: GameLength;
  stage: StageId;
  day: number;
  at: PlaceId;
  /** Dirty money, once the real estate stage opens. */
  cash: number;
  /** Clean money, once the real estate stage opens. */
  bank: number;
  debt: number;
  space: number;
  guns: number;
  health: number;
  stars: number;
  /** How the street sees you, from 0 to 5. Letting robbers get away lowers it. */
  respect: number;
  /** Day the respect last changed. */
  respectSince: number;
  /** How each borough sees you, from 0 to 10, and when that last changed. Respect is their average. */
  standing: Record<PlaceId, { level: number; since: number }>;
  /** How angry the shark is. Raised by shooting his goons, cleared by paying him off. */
  grudge: number;
  /** Goons stay away through this day. */
  graceUntil: number;
  bag: Bag;
  stash: Bag;
  /** Room in the stash. Endless games only: the others never run out. */
  stashSpace: number;
  /** Average price paid for what is in the stash. Endless games only. */
  stashPaid: Bag;
  /** Average price paid for what is in the bag. */
  paid: Bag;
  prices: Partial<Bag>;
  flags: Partial<Record<GoodId, 'spike' | 'crash'>>;
  /** Supply and demand. Endless games only. */
  market: {
    events: MarketEvent[];
    /** How much your own trading has added to the street, compared to what the city sells in a day. */
    glut: Bag;
  };
  log: LogEntry[];
  pending: Pending[];
  /** What happened during the last move. */
  notices: Notice[];
  over: null | 'shot' | 'done';
  record: PlayerRecord;
  salesLog: SalesLog;
  /** Prices you've seen, newest last, for following the trend. Endless games only. */
  priceLog?: Partial<Record<GoodId, PriceSeen[]>>;
  crew: Runner[];
  candidates: Candidate[];
  muscle: Guard[];
  muscleCandidates: MuscleCandidate[];
  /** On retainer. */
  lawyers: Lawyer[];
  lawyerCandidate: Lawyer | null;
  drivers: Driver[];
  driverCandidates: Driver[];
  /** The case against you, if there is one. */
  courtCase: CourtCase | null;
  /** Nobody dares steal from you through this day. */
  scaredUntil: number;
  consigliere: Consigliere | null;
  consigliereCandidate: Consigliere | null;
  /** The sit-down your consigliere is at, the day you can send them again, and when each person who said no will talk again. */
  sitDowns: { away: { who: SitDownWho; ask: Ask; backOn: number } | null; homeUntil: number; refused: Partial<Record<SitDownWho, number>> };
  /** Today's advice. Some of it is wrong. */
  tips: Tip[];
  /** The last day your consigliere brought up each subject, so the same few don't come up every day. */
  raised?: Partial<Record<string, number>>;
  /** The first day Rusk or your consigliere will look into another crew. */
  sourceAgain?: Partial<Record<Exclude<Source, 'hood'>, number>>;
  /** Money made and spent since the last day ended, and on recent days, newest first. Endless games only. */
  books: { today: Ledger; days: Ledger[] };
  /** What ratings are out of. Older saves counted to 5 and don't have this. */
  ratedTo: number;
  /** How many runners you have room for. The lieutenant doesn't count. */
  crewRoom: number;
  /** Id of the runner who runs the street for you. */
  lieutenant: number | null;
  nextRunnerId: number;
  properties: Property[];
  wall: WallStreet;
  /** How interested the tax people are, from 0 to 100. */
  irs: { heat: number; met: boolean; nextVisit: number };
  /** Buildings the other developer owns, and when you can lean on him again. */
  rival: { lots: string[]; leanAgain: number };
  /** What each neighborhood thinks of you as a landlord, from -100 to 100. */
  goodwill: Record<PlaceId, number>;
  /** Your businesses never clean you down below this much cash. */
  cashFloor: number;
  /** Whether you've heard to put money in the bank. */
  tipped: boolean;
  report: DayReport;
  /** Last day of each perk you have. */
  perks: Partial<Record<PerkId, number>>;
  /** Nobody asks for a donation before this day. */
  nextAsk: number;
  /** Suppliers who have called you. */
  supplies: Partial<Record<GoodId, Supply>>;
  rusk: RuskState;
  /** How Stu feels about you, from 0 to 100, and the day you last borrowed. */
  stu: { trust: number; borrowedOn: number };
  /** How tough you are from the gym, where Brannigan is working, and when each borough takes another gift. */
  town: { toughness: number; hotspot: { place: PlaceId; until: number } | null; churchAgain: number; givenAgain?: Partial<Record<string, number>>; pull?: Partial<Record<PlaceId, number>>; bodegas?: Partial<Record<PlaceId, Bodega>>; vest?: boolean; wing?: 'quiet' | 'named'; backed?: Partial<Record<string, number>>; favors?: Partial<Record<string, Favor>>; setUp?: SetUp; wronged?: Wronged };
  /** The crews that run every neighborhood but yours. */
  turf: Partial<Record<PlaceId, Turf>>;
  /** Random number generator state. Same seed and same moves always give the same run. */
  rng: number;
}
