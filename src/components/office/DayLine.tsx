import { shortMoney } from '../../game/format';

interface Props {
  label: string;
  amount: number;
  kind: 'dirty' | 'clean';
}

export function DayLine({ label, amount, kind }: Props) {
  return (
    <div className={kind}>
      <dt>{label}</dt>
      <dd>{amount > 0 ? '+' : ''}{shortMoney(amount)}</dd>
    </div>
  );
}
