import { SUPPLY, supplierOf } from '../../game/config/suppliers';
import { money, shortMoney } from '../../game/format';
import { dueQuote } from '../../game/suppliers/reckoning';
import type { SupplyDue } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { SupplierScene } from '../scene/SupplierScene';

interface Props {
  due: SupplyDue;
}

export function DueDialog({ due }: Props) {
  const { state: s, play } = useGame();
  const { cost, canPay, canMakeUp } = dueQuote(s, due);
  const { contact, unit } = supplierOf(due.good);
  return (
    <Dialog>
      <SupplierScene good={due.good} />
      <h2>You came up short</h2>
      <p>The month is over and you're {due.missing} {unit} behind. {canMakeUp ? `${contact} would like to know what you plan to do about it.` : `This is the second month in a row, and ${contact} won't wait again.`} You have {money(s.cash)} in cash.</p>
      <div className="choices">
        <button className="hot" disabled={!canPay} onClick={() => play({ type: 'supplyDue', choice: 'pay' })}>Pay {shortMoney(cost)} anyway</button>
        <button disabled={!canMakeUp} onClick={() => play({ type: 'supplyDue', choice: 'makeUp' })}>Make it up next month</button>
        <button className="full" onClick={() => play({ type: 'supplyDue', choice: 'refuse' })}>Refuse to pay</button>
      </div>
      <p className="hint">
        Pay and you're even, but you don't get the product.{canMakeUp && ` Make it up and it's added to next month's order, with everything costing ${SUPPLY.lateRaise * 100}% more.`} Refuse and the deal is off, and they start shooting.
      </p>
    </Dialog>
  );
}
