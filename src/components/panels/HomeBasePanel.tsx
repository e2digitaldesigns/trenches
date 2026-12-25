import { GOONS } from '../../game/config/goons';
import { MODES } from '../../game/config/modes';
import { SHARK_SHORT } from '../../game/config/people';
import { isEndless } from '../../game/selectors';
import { debtRate, stuMood } from '../../game/stu';
import { isBoss } from '../../game/estate/properties';
import { money } from '../../game/format';
import { moneyMax, type MoneyMove } from '../../game/homeBase';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';

const BUTTONS: { kind: MoneyMove; label: string }[] = [
  { kind: 'repay', label: `Pay ${SHARK_SHORT}` },
  { kind: 'borrow', label: 'Borrow' },
  { kind: 'deposit', label: 'Deposit' },
  { kind: 'withdraw', label: 'Withdraw' },
];

interface Props {
  title?: string;
  onOpen: OpenDialog;
}

export function HomeBasePanel({ title = 'Home base', onOpen }: Props) {
  const { state: s } = useGame();
  const rate = MODES[s.days].bankRate;
  const bankNote = isBoss(s)
    ? 'The bank only takes clean money now, so your businesses have to clean your cash before it goes in.'
    : `${rate ? `The bank pays ${Math.round(rate * 100)}% and muggers` : 'The bank pays no interest in an endless game, but muggers'} can't touch it.`;
  const canClearDebt = s.debt > 0 && s.cash >= s.debt;
  return (
    <section aria-label={title}>
      <h2>{title}</h2>
      <div className="button-row">
        {BUTTONS.map(({ kind, label }) => (
          <button key={kind} className={kind === 'repay' && canClearDebt ? 'hot' : undefined} disabled={!moneyMax(s, kind)} onClick={() => onOpen({ type: 'money', kind })}>
            {label}
          </button>
        ))}
        <button onClick={() => onOpen({ type: 'stash' })}>Stash</button>
      </div>
      <p className="hint">
        Debt grows {Math.round(debtRate(s) * 100)}% a day. Owe {money(GOONS.start)} or more and {SHARK_SHORT} sends his goons.{isEndless(s) && ` ${SHARK_SHORT} ${stuMood(s)}. Pay fast and he gives you better terms. Run from his goons and he gets meaner.`}{' '}
        {bankNote}
      </p>
    </section>
  );
}
