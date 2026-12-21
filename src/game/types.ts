import type { Move } from './moves';

export type GoodId = 'coke' | 'heroin' | 'acid' | 'weed' | 'speed' | 'ludes';
export type PlaceId = 'bronx' | 'harlem' | 'park' | 'midtown' | 'brooklyn' | 'coney';
/** Days in a run. 0 is endless. */
export type GameLength = 30 | 90 | 0;
export type StageId = 'street' | 'crew' | 'estate';
export type LotType = 'laundromat' | 'nightclub' | 'apartments' | 'builder';
export type Push = 'low' | 'normal' | 'high';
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
}

export interface GoonEncounter {
  type: 'goons';
  count: number;
  note: string;
  fired: boolean;
}

export interface Offer {
  type: 'coat' | 'gun' | 'doctor';
  price: number;
}

export interface Post {
  place: PlaceId;
  good: GoodId;
  /** Your money the runner is working with. */
  budget: number;
  /** What you handed them at first. Losses and robberies eat into it. */
  given?: number;
}

export interface Candidate {
  id: number;
  name: string;
  /** Both go from 1 to 5. */
  skill: number;
  heat: number;
  wage: number;
  /** 0 to 100. Players never see this. */
  loyalty: number;
}

export interface Runner extends Candidate {
  hiredOn: number;
  post: Post | null;
  /** What they said they made on recent days, newest first. */
  reports: number[];
  /** What they should have made on each of those days. */
  goals: number[];
  /** Taken from you since you last checked. Players never see this. */
  skimmed: number;
}

/** Who a guard is protecting: you, a runner by id, or nobody yet. */
export type GuardPost = 'you' | number | null;

export interface MuscleCandidate {
  id: number;
  name: string;
  /** From 1 to 5. */
  strength: number;
  wage: number;
}

export interface Guard extends MuscleCandidate {
  guards: GuardPost;
}

/** A runner got picked up. */
export interface Arrest {
  type: 'arrest';
  runner: number;
  bail: number;
  /** What the cops took off them. */
  seized: number;
  lawyerTried: boolean;
}

export interface Lawyer {
  id: number;
  name: string;
  /** From 1 to 5. */
  skill: number;
  wage: number;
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
  /** The runner who got robbed, or null if it was you. */
  victim: number | null;
  lost: number;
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

export type Pending = FundraiserAsk | CopEncounter | GoonEncounter | Offer | Mugging | Robbery | Arrest | Theft | StageNews | SupplyDue;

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
}

/** Where you stand with a supplier who has called you. */
export interface Supply {
  good: GoodId;
  deal: SupplyDeal | null;
  /** Set after you refuse to pay. The fee ends it. */
  war: { fee: number } | null;
  /** They won't deal with you before this day. */
  awayUntil: number;
}

export interface Property {
  /** Lot id. */
  lot: string;
  paid: number;
  push: Push;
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
  | { type: 'protected'; line: string }
  | { type: 'payback'; won: boolean; line: string }
  | { type: 'runnerQuit'; name: string; taken: number };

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
  /** Everything you and the crew have sold, by drug. */
  sold: Bag;
}

/** One kind of money made or spent. */
export type LedgerLine =
  | 'sales' | 'crew' | 'route' | 'dealers' | 'rent' | 'loot'
  | 'wages' | 'lieutenant' | 'consigliere' | 'muscle' | 'interest' | 'stolen' | 'law' | 'suppliers' | 'cleaning' | 'buildings' | 'gear' | 'health' | 'donations';
/** Money made is above zero, and money spent is below. */
export type Ledger = Partial<Record<LedgerLine, number>>;

/** Your top adviser. */
export interface Consigliere {
  id: number;
  name: string;
  /** From 1 to 5. */
  skill: number;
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
  log: LogEntry[];
  pending: Pending[];
  /** What happened during the last move. */
  notices: Notice[];
  over: null | 'shot' | 'done';
  record: PlayerRecord;
  crew: Runner[];
  candidates: Candidate[];
  muscle: Guard[];
  muscleCandidates: MuscleCandidate[];
  /** On retainer. */
  lawyer: Lawyer | null;
  lawyerCandidate: Lawyer | null;
  consigliere: Consigliere | null;
  consigliereCandidate: Consigliere | null;
  /** Today's advice. Some of it is wrong. */
  tips: Tip[];
  /** Money made and spent since the last day ended, and on recent days, newest first. Endless games only. */
  books: { today: Ledger; days: Ledger[] };
  /** How many runners you have room for. The lieutenant doesn't count. */
  crewRoom: number;
  /** Id of the runner who runs the street for you. */
  lieutenant: number | null;
  nextRunnerId: number;
  properties: Property[];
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
  /** Random number generator state. Same seed and same moves always give the same run. */
  rng: number;
}
