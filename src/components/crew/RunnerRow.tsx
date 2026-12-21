import { reviewRunner } from '../../game/crew/review';
import { shortMoney } from '../../game/format';
import type { Runner } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './RunnerRow.css';
import { runnerStatus } from './runnerStatus';

interface Props {
  runner: Runner;
  onOpen: OpenDialog;
}

export function RunnerRow({ runner, onOpen }: Props) {
  const { state: s } = useGame();
  const idle = !runner.post && runner.id !== s.lieutenant;
  const [today] = runner.reports;
  const flag = reviewRunner(s, runner).find(finding => finding.flag)?.flag;
  return (
    <button className="runner-row" onClick={() => onOpen({ type: 'runner', id: runner.id })}>
      <span><b>{runner.name}</b><small className={idle ? 'idle' : undefined}>{runnerStatus(s, runner)}</small>{flag && <small className="idle">{flag}</small>}</span>
      {today !== undefined && runner.id !== s.lieutenant && (
        <strong className={today < 0 ? 'lost' : 'made'}>{today < 0 ? '' : '+'}{shortMoney(today)}</strong>
      )}
    </button>
  );
}
