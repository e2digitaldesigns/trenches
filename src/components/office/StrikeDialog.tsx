import { lotById } from '../../game/config/estate';
import { TENANTS } from '../../game/config/trouble';
import { strongest } from '../../game/crew/muscle';
import { ownedLot } from '../../game/estate/properties';
import { demandCost } from '../../game/estate/tenants';
import { money, shortMoney } from '../../game/format';
import type { Strike } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { StrikeScene } from '../scene/StrikeScene';

interface Props {
  strike: Strike;
}

export function StrikeDialog({ strike: { lot } }: Props) {
  const { state: s, play } = useGame();
  const property = ownedLot(s, lot);
  if (!property) return null;
  const cost = demandCost(property);
  const muscle = strongest(s);
  return (
    <Dialog>
      <StrikeScene />
      <h2>Rent strike</h2>
      <p>The tenants at {lotById(lot)?.name} stopped paying. They want the heat fixed and the rent brought down. You have {money(s.bank)} clean.</p>
      <div className="choices">
        <button className="hot" disabled={s.bank < cost} onClick={() => play({ type: 'strike', choice: 'demands' })}>Meet their demands, {shortMoney(cost)}</button>
        <button onClick={() => play({ type: 'strike', choice: 'wait' })}>Wait them out</button>
        <button className="full" disabled={!muscle} onClick={() => play({ type: 'strike', choice: 'force' })}>{muscle ? `Send ${muscle.name} to knock on doors` : 'No muscle to send'}</button>
      </div>
      <p className="hint">
        Meeting their demands puts rent back to fair. Waiting costs you {TENANTS.strikeDays} days of rent. Knocking on doors ends it tomorrow, but puts a star on you, and the neighborhood won't forget it.
      </p>
    </Dialog>
  );
}
