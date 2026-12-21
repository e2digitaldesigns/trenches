import { useState } from 'react';
import { IRS } from '../../game/config/trouble';
import { lotOutput } from '../../game/estate/estateDay';
import { irsMood } from '../../game/estate/irs';
import { shortMoney } from '../../game/format';
import { onWall } from '../../game/wall/stocks';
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
      {s.irs.met && <p>{IRS.agent} is {{ Quiet: 'leaving you alone', Curious: 'keeping an eye on you', Digging: 'going through your records', 'Closing in': 'very close to something' }[irsMood(s.irs.heat)]}.</p>}
      {onWall(s) && (
        <label className="managers">
          <input type="checkbox" checked={s.wall.managers} onChange={() => play({ type: 'toggleManagers' })} />
          Let managers run my buildings. They push as hard as the IRS allows and fix what burns.
        </label>
      )}
      <label>Always keep this much dirty cash
        <input inputMode="numeric" autoComplete="off" value={text} onChange={e => setText(e.target.value)} onBlur={save} onKeyDown={e => e.key === 'Enter' && save()} />
      </label>
      <p className="hint">Wages, bail, bribes and product are paid in dirty cash, so don't clean it all. Pushing a business hard gets the IRS interested, and pushing easy cools them off. You've made {shortMoney(s.record.cleaned)} clean so far.</p>
    </section>
  );
}
