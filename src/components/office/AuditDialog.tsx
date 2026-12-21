import { lotById } from '../../game/config/estate';
import { IRS } from '../../game/config/trouble';
import { auditLawyerOdds, type AuditChoice } from '../../game/estate/irs';
import { money, shortMoney } from '../../game/format';
import type { Audit } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { DoyleScene } from '../scene/DoyleScene';

interface Props {
  audit: Audit;
}

const percent = (odds: number) => `${Math.round(odds * 100)}%`;

export function AuditDialog({ audit: { lot, owed, note } }: Props) {
  const { state: s, play } = useGame();
  const name = lotById(lot)?.name;
  const choose = (choice: AuditChoice) => () => play({ type: 'audit', choice });
  return (
    <Dialog>
      <DoyleScene />
      <h2>{IRS.agent} is back</h2>
      <p>{note || `She has a few questions about ${name}. By her math you owe ${money(owed)}.`} You have {money(s.bank)} clean.</p>
      <div className="choices">
        <button className="hot" disabled={s.bank < owed} onClick={choose('pay')}>Pay {shortMoney(owed)}</button>
        <button disabled={!s.lawyer} onClick={choose('lawyer')}>{s.lawyer ? `Send ${s.lawyer.name}, ${percent(auditLawyerOdds(s))}` : 'No lawyer to send'}</button>
        <button onClick={choose('shred')}>Shred the records, {percent(IRS.shredOdds)}</button>
        <button onClick={choose('surrender')}>Give up the building</button>
        {!note && <button className="full" onClick={choose('bribe')}>Offer her an envelope</button>}
      </div>
      <p className="hint">
        Paying cools her off. If your lawyer loses, the bill goes up by half. If she catches you shredding, she takes {name} and you get a star. Giving up {name} costs no money and cools her off the most.
      </p>
    </Dialog>
  );
}
