import { BODEGAS } from '../../game/config/bodegas';
import { placeById } from '../../game/config/places';
import { RUSK } from '../../game/config/rusk';
import { money } from '../../game/format';
import { makeUpCost } from '../../game/rusk/answer';
import { yourBodegas } from '../../game/town/bodegas';
import { needsAction } from '../../game/needsAction';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { CasePanel } from '../court/CasePanel';
import { SetUpPanel } from '../town/SetUpPanel';
import { WrongedPanel } from '../town/WrongedPanel';
import './ActionPanel.css';

/** Everything that needs a decision from you, in one place. */
interface Props {
  onOpen: OpenDialog;
}

export function ActionPanel({ onOpen }: Props) {
  const { state: s, play } = useGame();
  const funds = s.cash + s.bank;
  const angry = s.rusk.met && !s.rusk.owned && !s.rusk.dead && s.rusk.mood < RUSK.angryAt;
  const owing = yourBodegas(s).filter(([, b]) => !!b.owed);
  return (
    <section aria-label="Action" className="action-panel">
      <h2>Action</h2>
      {!needsAction(s) && <p className="hint">Nothing needs you right now.</p>}
      <CasePanel onOpen={onOpen} />
      <SetUpPanel onOpen={onOpen} />
      <WrongedPanel />
      {!!s.rusk.owed && (
        <div className="action-item">
          <p><b>You owe Detective Rusk {money(s.rusk.owed)}.</b> A missed payment sours him.</p>
          <button className="hot" disabled={funds < s.rusk.owed} onClick={() => play({ type: 'ruskPay', paying: true, late: true })}>Pay what you owe him</button>
        </div>
      )}
      {angry && (
        <div className="action-item">
          <p><b>Rusk is angry with you.</b> Angry cops set people up, even at your bodegas.</p>
          <button className="hot" disabled={funds < makeUpCost(s)} onClick={() => play({ type: 'ruskPay', paying: true, makeUp: true })}>Make it right, {money(makeUpCost(s))}</button>
        </div>
      )}
      {owing.map(([place, b]) => (
        <div key={place} className="action-item">
          <p><b>You owe {b.mine ? `the clerk at ${BODEGAS[place]!.name}` : `${BODEGAS[place]!.owner} in ${placeById(place).name}`} {money(b.owed!)}.</b> Nobody opens the back room until you pay.</p>
          <button className="hot" disabled={funds < b.owed!} onClick={() => play({ type: 'bodegaDeal', action: 'payOwed', place })}>Pay {money(b.owed!)}</button>
        </div>
      ))}
    </section>
  );
}
