import { SEC } from '../../game/config/wall';
import { secLawyerOdds, type SecChoice } from '../../game/wall/sec';
import { money, shortMoney } from '../../game/format';
import type { SecVisit } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { SecScene } from '../scene/SecScene';

interface Props {
  visit: SecVisit;
}

export function SecDialog({ visit: { fine, first } }: Props) {
  const { state: s, play } = useGame();
  const choose = (choice: SecChoice) => () => play({ type: 'sec', choice });
  return (
    <Dialog>
      <SecScene />
      <h2>{SEC.agent}, SEC</h2>
      <p>{first ? "He looks like he hasn't slept since the exchange opened. He has a chart of your trades, and a chart of your headlines, and they're the same chart." : 'He brought the chart back. It got longer.'} He wants {money(fine)}, and you have {money(s.bank)} clean.</p>
      <div className="choices">
        <button className="hot" disabled={s.bank < fine} onClick={choose('pay')}>Pay {shortMoney(fine)}</button>
        <button disabled={!s.lawyer} onClick={choose('lawyer')}>{s.lawyer ? `Send ${s.lawyer.name}, ${Math.round(secLawyerOdds(s) * 100)}%` : 'No lawyer to send'}</button>
        <button className="full" onClick={choose('refuse')}>Tell him to prove it</button>
      </div>
      <p className="hint">Paying cools him off the most. If your lawyer loses, the fine goes up by half. Refuse, and he freezes your trading account for {SEC.frozenDays} days while he looks for proof.</p>
    </Dialog>
  );
}
