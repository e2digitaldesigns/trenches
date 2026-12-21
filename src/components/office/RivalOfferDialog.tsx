import { lotById } from '../../game/config/estate';
import { placeById } from '../../game/config/places';
import { RIVAL } from '../../game/config/trouble';
import { ownedLot } from '../../game/estate/properties';
import { money, shortMoney } from '../../game/format';
import type { RivalOffer } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { VossScene } from '../scene/VossScene';

interface Props {
  offer: RivalOffer;
}

export function RivalOfferDialog({ offer: { lot, price } }: Props) {
  const { state: s, play } = useGame();
  const building = lotById(lot);
  const paid = ownedLot(s, lot)?.paid ?? 0;
  return (
    <Dialog>
      <VossScene />
      <h2>{RIVAL.name} makes an offer</h2>
      <p>He'll give you {money(price)} for {building?.name}, clean. It usually goes for about {money(paid)}. He's smiling, which is new.</p>
      <div className="dialog-buttons">
        <button onClick={() => play({ type: 'rivalOffer', yes: false })}>Not for sale</button>
        <button className="hot" onClick={() => play({ type: 'rivalOffer', yes: true })}>Sell for {shortMoney(price)}</button>
      </div>
      <p className="hint">Selling gives him a foothold in {building && placeById(building.place).name.replace('The ', 'the ')}, and he'll want a lot more to give it back.</p>
    </Dialog>
  );
}
