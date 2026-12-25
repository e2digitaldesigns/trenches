import { useState } from 'react';
import { money } from '../../game/format';
import { capAmount } from '../common/capAmount';

interface Props {
  asked: number;
  /** The most you can give. */
  max: number;
  /** What a given amount would do, in a few words. */
  effect: (amount: number) => string;
  verb?: string;
  onGive: (amount: number) => void;
  onCancel: () => void;
  cancel?: string;
}

/** Pick what to give. It starts at what they asked for. */
export function GiftAmount({ asked, max, effect, verb = 'Give', onGive, onCancel, cancel = 'Not now' }: Props) {
  const [text, setText] = useState(String(Math.min(asked, max)));
  const amount = Math.max(0, Math.min(max, Math.round(Number(text.replace(/[^\d.]/g, '')) || 0)));
  return (
    <form onSubmit={e => { e.preventDefault(); if (amount > 0) onGive(amount); }}>
      <p>They ask for {money(asked)}. You can give whatever you like.</p>
      <div className="amount">
        <input inputMode="numeric" autoComplete="off" aria-label="How much to give" value={text} onFocus={e => e.target.select()} onChange={e => setText(capAmount(e.target.value, max))} />
        <button type="button" onClick={() => setText(String(Math.min(asked, max)))}>What they ask</button>
        <button type="button" onClick={() => setText(String(Math.min(asked * 2, max)))}>Double</button>
      </div>
      <input type="range" min={1} max={Math.max(1, max)} value={Math.max(1, amount)} aria-label="Amount slider" onChange={e => setText(e.target.value)} />
      <p aria-live="polite"><b>{amount > 0 ? effect(amount) : 'Pick an amount'}</b></p>
      <p className="hint">Giving less gets you less than your money's worth. Giving more helps a little more, up to double.</p>
      <div className="dialog-buttons">
        <button type="button" onClick={onCancel}>{cancel}</button>
        <button className="hot" disabled={amount < 1}>{verb} {amount > 0 && money(amount)}</button>
      </div>
    </form>
  );
}
