import { RULES } from '../../game/config/rules';
import { money } from '../../game/format';
import type { Offer } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from './Dialog';

const OFFERS: Record<Offer['type'], { title: string; line: (price: string) => string }> = {
  coat: { title: 'A bigger coat', line: price => `A guy on the corner has a coat with ${RULES.coatBonus} more pockets. He wants ${price}.` },
  gun: { title: 'A gun for sale', line: price => `Someone offers you a gun for ${price}. It takes ${RULES.gunSpace} spaces in your coat and lets you fight back.` },
  doctor: { title: 'Get patched up?', line: price => `A doctor nearby will fix you up for ${price}.` },
};

interface Props {
  offer: Offer;
}

export function OfferDialog({ offer }: Props) {
  const { state, play } = useGame();
  const { title, line } = OFFERS[offer.type];
  const price = money(offer.price);
  return (
    <Dialog>
      <h2>{title}</h2>
      <p>{line(price)}</p>
      <p>You have {money(state.cash)}.</p>
      <div className="dialog-buttons">
        <button onClick={() => play({ type: 'offer', yes: false })}>No thanks</button>
        <button className="hot" onClick={() => play({ type: 'offer', yes: true })}>Pay {price}</button>
      </div>
    </Dialog>
  );
}
