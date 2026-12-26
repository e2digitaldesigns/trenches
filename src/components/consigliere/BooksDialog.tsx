import { RATINGS } from '../../game/config/ratings';
import { rightOdds } from '../../game/consigliere/advise';
import { cutShare } from '../../game/consigliere/hire';
import { shortMoney } from '../../game/format';
import { addUp, LEDGER_LINES, net } from '../../game/ledger';
import { useGame } from '../../state/useGame';
import { TieLine } from '../crew/TieLine';
import { Dialog } from '../dialogs/Dialog';
import './BooksDialog.css';
import { BooksTable } from './BooksTable';

interface Props {
  onClose: () => void;
}

/** Where the money came from and where it went. */
export function BooksDialog({ onClose }: Props) {
  const { state: { consigliere, books }, play } = useGame();
  if (!consigliere) return null;
  const { days } = books;
  const lastDay = days[0] ?? {};
  const week = addUp(days);
  const [made, spent] = [1, -1].map(sign => LEDGER_LINES.filter(({ id }) => (week[id] ?? 0) * sign > 0).sort((a, b) => Math.abs(week[b.id]!) - Math.abs(week[a.id]!)));
  const span = days.length === 1 ? 'Last day' : `${days.length} days`;
  return (
    <Dialog onClose={onClose}>
      <h2>The books</h2>
      {days.length
        ? (
          <>
            <p>Over the last {days.length === 1 ? 'day' : `${days.length} days`} you came out {shortMoney(Math.abs(net(week)))} {net(week) < 0 ? 'behind' : 'ahead'}.</p>
            <BooksTable title="Money in" lines={made} lastDay={lastDay} week={week} span={span} />
            <BooksTable title="Money out" lines={spent} lastDay={lastDay} week={week} span={span} />
          </>
        )
        : <p>Nothing to show yet. Come back after a day or two.</p>}
      <p className="hint">
        {consigliere.name} takes {Math.round(cutShare(consigliere) * 100)}% of what you bring in, and is right about {Math.round(rightOdds(consigliere) * 100)}% of the time. The books are always right. The advice isn't. Connections {consigliere.connections} of {RATINGS.max}.
      </p>
      <TieLine knows={consigliere.knows} />
      <div className="dialog-buttons">
        <button onClick={() => { play({ type: 'fireConsigliere' }); onClose(); }}>Let them go</button>
        <button className="hot" onClick={onClose}>Done</button>
      </div>
    </Dialog>
  );
}
