import { LOT_KINDS, lotById, PUSH_ORDER, PUSHES } from '../../game/config/estate';
import { placeById } from '../../game/config/places';
import { lotOutput } from '../../game/estate/estateDay';
import { canBuy, lotPrice, ownedLot, resaleValue, takesCash } from '../../game/estate/properties';
import { money, shortMoney } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { LotScene } from '../scene/LotScene';
import './LotDialog.css';

interface Props {
  id: string;
  onClose: () => void;
}

export function LotDialog({ id, onClose }: Props) {
  const { state: s, play } = useGame();
  const lot = lotById(id);
  if (!lot) return null;
  const owned = ownedLot(s, id);
  const kind = LOT_KINDS[lot.type];
  const push = owned?.push ?? 'normal';
  const { rent, volume, fee } = lotOutput({ lot: id, push });
  const price = lotPrice(s, lot);
  const cashOnly = takesCash(s, lot);

  return (
    <Dialog onClose={onClose}>
      <LotScene type={lot.type} />
      <h2>{lot.name}</h2>
      <p>{kind.name} in {placeById(lot.place).name.replace('The ', 'the ')}. {kind.blurb}</p>
      <p>Makes <b>{money(rent)}</b> a day in clean rent, and takes in up to <b>{money(volume)}</b> of dirty money a day. {Math.round((1 - fee) * 100)}% of that comes out clean.</p>
      {owned && (
        <>
          <h3>How hard to push it</h3>
          <div className="pushes">
            {PUSH_ORDER.map(option => (
              <button key={option} aria-pressed={push === option} onClick={() => play({ type: 'setPush', lot: id, push: option })}>
                <b>{PUSHES[option].label}</b><small>{shortMoney(lotOutput({ lot: id, push: option }).volume)}, lose {PUSHES[option].fee * 100}%</small>
              </button>
            ))}
          </div>
        </>
      )}
      <div className="dialog-buttons">
        {owned
          ? <button onClick={() => { play({ type: 'sellLot', lot: id }); onClose(); }}>Sell for {shortMoney(resaleValue(owned))}</button>
          : <button className="hot" disabled={!canBuy(s, lot)} onClick={() => { play({ type: 'buyLot', lot: id }); onClose(); }}>Buy for {shortMoney(price)}</button>}
        <button onClick={onClose}>Close</button>
      </div>
      {!owned && (
        <p className="hint">
          {cashOnly
            ? `They'll take dirty cash for this one, and you have ${money(s.cash)}. After your first laundromat, everything takes clean money.`
            : `This takes clean money, and you have ${money(s.bank)}.${s.record.lotsBought ? '' : ' A laundromat is the only thing you can start with in cash.'}`}
        </p>
      )}
    </Dialog>
  );
}
