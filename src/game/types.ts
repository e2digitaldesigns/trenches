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

export type Pending = CopEncounter | GoonEncounter | Offer;

/** What the player has done so far. Later stages look back at this. */
export interface PlayerRecord {
  copFights: number;
  copsDown: number;
  goonFights: number;
  beatings: number;
  bribesPaid: number;
  donated: number;
  borrowed: number;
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
  over: null | 'shot' | 'done';
  record: PlayerRecord;
  /** Random number generator state. Same seed and same moves always give the same run. */
  rng: number;
}
