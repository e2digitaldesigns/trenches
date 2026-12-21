import { RENT_ORDER, RENTS } from '../../game/config/trouble';
import { baseRent } from '../../game/estate/estateDay';
import { tenantMood } from '../../game/estate/tenants';
import { shortMoney } from '../../game/format';
import type { Property } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  property: Property;
}

export function RentPicker({ property }: Props) {
  const { play } = useGame();
  return (
    <>
      <h3>Rent, tenants are {tenantMood(property.mood)}</h3>
      <div className="pushes">
        {RENT_ORDER.map(rent => (
          <button key={rent} aria-pressed={property.rent === rent} onClick={() => play({ type: 'setRent', lot: property.lot, rent })}>
            <b>{RENTS[rent].label}</b><small>{shortMoney(baseRent({ ...property, rent }))} a day</small>
          </button>
        ))}
      </div>
      <p className="hint">Squeeze them long enough and they'll stop paying.</p>
    </>
  );
}
