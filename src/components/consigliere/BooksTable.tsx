import { shortMoney } from '../../game/format';
import type { LEDGER_LINES } from '../../game/ledger';
import type { Ledger } from '../../game/types';

interface Props {
  title: string;
  lines: (typeof LEDGER_LINES)[number][];
  lastDay: Ledger;
  week: Ledger;
  /** Heading of the second column. */
  span: string;
}

export function BooksTable({ title, lines, lastDay, week, span }: Props) {
  if (!lines.length) return null;
  return (
    <table className="books">
      <thead><tr><th scope="col">{title}</th><th scope="col">Last day</th><th scope="col">{span}</th></tr></thead>
      <tbody>
        {lines.map(({ id, label }) => (
          <tr key={id}><th scope="row">{label}</th><td>{shortMoney(lastDay[id] ?? 0)}</td><td>{shortMoney(week[id] ?? 0)}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
