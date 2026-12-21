import { lotById } from '../../game/config/estate';
import { FIRE } from '../../game/config/trouble';
import { lotOutput, rentToday } from '../../game/estate/estateDay';
import { repairCost } from '../../game/estate/fires';
import { hasTenants } from '../../game/estate/tenants';
import { money, shortMoney } from '../../game/format';
import { resaleValue } from '../../game/selectors';
import type { Property } from '../../game/types';
import { useGame } from '../../state/useGame';
import { LotNumbers } from './LotNumbers';
import { PushPicker } from './PushPicker';
import { RentPicker } from './RentPicker';

interface Props {
  property: Property;
  onClose: () => void;
}

export function OwnedLot({ property, onClose }: Props) {
  const { state: s, play } = useGame();
  const { lot, burned, closedUntil, strikeUntil } = property;
  const cost = repairCost(s, property);
  const sell = <button onClick={() => { play({ type: 'sellLot', lot }); onClose(); }}>Sell for {shortMoney(resaleValue(property))}</button>;

  if (burned) return (
    <>
      <p>It burned down, so it's not making or cleaning anything.</p>
      <div className="dialog-buttons">
        <button className="hot" disabled={s.bank < cost} onClick={() => { play({ type: 'repair', lot }); onClose(); }}>Fix it for {shortMoney(cost)}</button>
        {sell}
        <button onClick={onClose}>Close</button>
      </div>
      <p className="hint">Repairs take clean money and {FIRE.daysClosed} days. You have {money(s.bank)}. Owning a construction company cuts the bill in half.</p>
    </>
  );

  return (
    <>
      {s.day <= closedUntil
        ? <p>Closed for repairs through day {closedUntil}.</p>
        : <LotNumbers {...lotOutput(property)} rent={rentToday(s, property)} />}
      {s.day <= strikeUntil && <p>The tenants aren't paying rent through day {strikeUntil}.</p>}
      {hasTenants(property) ? <RentPicker property={property} /> : <PushPicker property={property} />}
      <div className="dialog-buttons">{sell}<button onClick={onClose}>Close</button></div>
      {hasTenants(property) && <p className="hint">{lotById(lot)?.name} is full of people who will remember how you treated them.</p>}
    </>
  );
}
