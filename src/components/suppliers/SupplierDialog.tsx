import { DEAL_NAMES, SUPPLY, supplierOf, termsOf } from '../../game/config/suppliers';
import { exitFee, stillDue } from '../../game/suppliers/deal';
import type { GoodId } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { SupplierScene } from '../scene/SupplierScene';
import { DealersToggle } from './DealersToggle';
import { DealOption } from './DealOption';
import { LeaveDeal } from './LeaveDeal';
import { SalesSummary } from './SalesSummary';
import './SupplierDialog.css';

interface Props {
  good: GoodId;
  onClose: () => void;
}

export function SupplierDialog({ good, onClose }: Props) {
  const { state: s } = useGame();
  const { contact, pitch, unit, shameful } = supplierOf(good);
  const deal = s.supplies[good]?.deal;
  const due = deal ? stillDue(deal) : 0;
  return (
    <Dialog onClose={onClose}>
      <SupplierScene good={good} />
      <h2>{contact}</h2>
      <p>
        {deal
          ? `You agreed to ${termsOf(good, deal.size).amount} ${unit} a month. ${due ? `Buy the last ${due} this month and you can move up to a bigger deal.` : 'You can move up to a bigger deal now.'}`
          : `"${pitch}"`}
      </p>
      <SalesSummary good={good} />
      <div className="deals">
        {DEAL_NAMES.map((name, size) => <DealOption key={name} good={good} size={size} onSigned={onClose} />)}
      </div>
      {deal && <DealersToggle deal={deal} />}
      <p className="hint">
        A month is {SUPPLY.month} days. Come up short and you pay for it anyway, or owe it next month at a higher price. Do it twice in a row and can't pay, or refuse, and people get hurt.
        {!deal && ` Leaving costs ${SUPPLY.exitMonths} months of orders.`}
        {!deal && shameful && ' Your crew and the street will think less of you for dealing with these people.'}
      </p>
      {deal && <LeaveDeal deal={deal} fee={exitFee(deal)} onLeft={onClose} />}
      <div className="dialog-buttons"><button onClick={onClose}>{deal ? 'Close' : 'Not now'}</button></div>
    </Dialog>
  );
}
