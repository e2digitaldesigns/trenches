import { useState } from 'react';
import { lotOutput } from '../../game/estate/estateDay';
import { shortMoney } from '../../game/format';
import { useGame } from '../../state/useGame';
import './CleaningPanel.css';

export function CleaningPanel() {
  const { state: s, play } = useGame();
  const [text, setText] = useState(String(s.cashFloor));
  const capacity = s.properties.reduce((sum, p) => sum + lotOutput(p).volume, 0);
  const save = () => {
    const amount = Number(text.replace(/[^\d.]/g, '')) || 0;
    setText(String(Math.floor(amount)));
    play({ type: 'setFloor', amount });
  };
  return (
    <section className="cleaning" aria-label="Cleaning">
      <h2>Cleaning</h2>
      <p>{s.properties.length ? `Your places can take in ${shortMoney(capacity)} of dirty money a day.` : 'You need a business to clean money. Your first laundromat can be paid for in cash.'}</p>
      <label>Always keep this much dirty cash
        <input inputMode="numeric" autoComplete="off" value={text} onChange={e => setText(e.target.value)} onBlur={save} onKeyDown={e => e.key === 'Enter' && save()} />
      </label>
      <p className="hint">Wages, bail, bribes and product are paid in dirty cash, so don't clean it all. You've made {shortMoney(s.record.cleaned)} clean so far.</p>
    </section>
  );
}
