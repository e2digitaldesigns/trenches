import type { MoneyMove } from '../../game/homeBase';
import type { GoodId, PlaceId, SitDownWho, StockId } from '../../game/types';

export type AmountRequest =
  | { type: 'trade'; action: 'buy' | 'sell' | 'drop'; good: GoodId }
  | { type: 'money'; kind: MoneyMove }
  | { type: 'order'; good: GoodId }
  | { type: 'stock'; action: 'buy' | 'sell'; stock: StockId }
  | { type: 'handOff'; id: number }
  | { type: 'moveStash'; dir: 'in' | 'out'; good: GoodId }
  | { type: 'bodegaMove'; dir: 'in' | 'out'; good: GoodId };

/** A window the player opened. Encounters and the end of a run open on their own. */
export type DialogRequest =
  | AmountRequest
  | { type: 'runner' | 'guard' | 'driver' | 'lawyer'; id: number }
  | { type: 'crewProfile' | 'hitCrew'; place: PlaceId }
  | { type: 'lot'; id: string }
  | { type: 'supplier'; good: GoodId }
  | { type: 'sitDown'; who: SitDownWho }
  | { type: 'hire'; tab?: number }
  | { type: 'town' }
  /** From the page, closing goes back to the page; from Look around, back there. */
  | { type: 'bodega'; fromPage?: boolean }
  | { type: 'goodStats'; good: GoodId }
  | { type: 'hitter' }
  /** Giving to a cause, or to a charity that takes stars off. */
  | { type: 'gift'; cause?: string; charity?: boolean }
  | { type: 'welcome' | 'newGame' | 'endGame' | 'bestRuns' | 'stash' | 'saveCode' | 'alerts' | 'books' | 'story' };

export type OpenDialog = (request: DialogRequest) => void;
