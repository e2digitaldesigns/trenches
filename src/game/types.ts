export type GoodId = 'coke' | 'heroin' | 'acid' | 'weed' | 'speed' | 'ludes';
export type PlaceId = 'bronx' | 'harlem' | 'park' | 'midtown' | 'brooklyn' | 'coney';
/** Days in a run. 0 is endless. */
export type GameLength = 30 | 90 | 0;
export type StageId = 'street' | 'crew';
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
  /** Taken from you since you last checked. Players never see this. */
  skimmed: number;
}

/** A runner got picked up. */
export interface Arrest {
  type: 'arrest';
  runner: number;
  bail: number;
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

export type Pending = CopEncounter | GoonEncounter | Offer | Arrest | Theft | StageNews;

/** Something that just happened to the player. Nothing to decide, but worth seeing. */
export type Notice =
  | { type: 'mugged'; lost: number }
  | { type: 'found'; good: GoodId; count: number }
  | { type: 'runnerRobbed'; name: string; lost: number }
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
}

export interface GameState {
  days: GameLength;
  stage: StageId;
  day: number;
  at: PlaceId;
  cash: number;
  bank: number;
  debt: number;
  space: number;
  guns: number;
  health: number;
  stars: number;
  /** How angry the shark is. Raised by shooting his goons, cleared by paying him off. */
  grudge: number;
  /** Goons stay away through this day. */
  graceUntil: number;
  bag: Bag;
  stash: Bag;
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
  /** How many runners you have room for. The lieutenant doesn't count. */
  crewRoom: number;
  /** Id of the runner who runs the street for you. */
  lieutenant: number | null;
  nextRunnerId: number;
  /** Random number generator state. Same seed and same moves always give the same run. */
  rng: number;
}
