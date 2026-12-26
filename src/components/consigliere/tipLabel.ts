import { shortMoney } from '../../game/format';
import type { Move } from '../../game/moves';
import { sellPrice } from '../../game/selectors';
import { orderTakesDay } from '../../game/suppliers/order';
import { buyCost } from '../../game/wall/trading';
import type { GameState } from '../../game/types';

/** Says what the button will do, with the price when there is one. */
export function tipLabel(s: GameState, move: Move): string {
  switch (move.type) {
    case 'buy': return `Buy ${move.qty} for ${shortMoney(move.qty * (s.prices[move.good] ?? 0))}`;
    case 'sell': return `Sell ${move.qty} for ${shortMoney(move.qty * (sellPrice(s, move.good) ?? 0))}`;
    case 'money': return `Pay ${shortMoney(move.amount)}`;
    case 'checkBooks': return 'Check the books, takes a day';
    case 'assign': return 'Send them';
    case 'order': return `Order ${move.qty}${orderTakesDay(s, move.good) ? ', takes a day' : ''}`;
    case 'buyStock': return `Buy ${move.qty.toLocaleString('en-US')} for ${shortMoney(buyCost(s, move.stock, move.qty))}`;
    case 'guard': return 'Assign them';
    case 'promote': return 'Promote them';
    case 'court': return 'Put them on it';
    case 'buyLot': return 'Buy it';
    default: return 'Do it';
  }
}
