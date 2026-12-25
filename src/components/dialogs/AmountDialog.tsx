import { useState, type FormEvent } from 'react';
import { clampQty } from '../../game/quantity';
import { useGame } from '../../state/useGame';
import './AmountDialog.css';
import { amountSpec } from './amountSpec';
import { Dialog } from './Dialog';
import type { AmountRequest } from './dialogRequest';
import { capAmount } from '../common/capAmount';

interface Props {
  request: AmountRequest;
  onClose: () => void;
}

export function AmountDialog({ request, onClose }: Props) {
  const { state, play } = useGame();
  const { title, line, verb, max, total, move } = amountSpec(state, request);
  const [text, setText] = useState(String(max));
  const amount = clampQty(Number(text.replace(/[^\d.]/g, '')), max);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (amount) play(move(amount));
    onClose();
  };

  return (
    <Dialog onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{title}</h2>
        <p>{line}</p>
        <div className="amount">
          <input inputMode="numeric" autoComplete="off" aria-label="Amount" autoFocus onFocus={e => e.target.select()} value={text} onChange={e => setText(capAmount(e.target.value, max))} />
          <button type="button" onClick={() => setText(String(Math.ceil(max / 2)))}>Half</button>
          <button type="button" onClick={() => setText(String(max))}>Max</button>
        </div>
        <input type="range" min={1} max={max} value={amount} aria-label="Amount slider" onChange={e => setText(e.target.value)} />
        <p aria-live="polite">{total(amount)}</p>
        <div className="dialog-buttons">
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="hot">{verb}</button>
        </div>
      </form>
    </Dialog>
  );
}
