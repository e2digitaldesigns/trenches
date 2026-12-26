import { BODEGAS } from '../../game/config/bodegas';
import { placeById } from '../../game/config/places';
import type { Wrong } from '../../game/config/wronged';
import { money } from '../../game/format';
import { makeRightCost } from '../../game/town/wronged';
import { useGame } from '../../state/useGame';

const DID: Record<Wrong, string> = {
  scare: 'You had the wrong person scared half to death',
  arm: 'You had the wrong arm broken',
  hospital: 'You put the wrong person in the hospital',
};

/** You hurt somebody who didn't do it. Make it right before he does something about it. */
export function WrongedPanel() {
  const { state: s, play } = useGame();
  const { wronged } = s.town;
  if (!wronged) return null;
  const { owner } = BODEGAS[wronged.place]!;
  const funds = s.cash + s.bank;
  const bills = makeRightCost(s, 'bills');
  const gift = makeRightCost(s, 'gift');
  return (
    <div className="action-item">
      <p><b>{DID[wronged.how]}.</b> {owner} in {placeById(wronged.place).name} never made that call, and everybody knows it. Make it right, or {owner} might go to the cops, or warn whoever really did it.</p>
      <button className="hot" disabled={funds < bills} onClick={() => play({ type: 'makeRight', how: 'bills' })}>{wronged.how === 'scare' ? 'Say sorry with an envelope' : 'Pay the hospital bills'}, {money(bills)}</button>
      <button disabled={funds < gift} onClick={() => play({ type: 'makeRight', how: 'gift' })}>Pay up and send a real gift, {money(gift)}</button>
      <p className="hint">A real gift leaves you on better terms than before, and {owner} is likelier to tell you who it really was.</p>
    </div>
  );
}
