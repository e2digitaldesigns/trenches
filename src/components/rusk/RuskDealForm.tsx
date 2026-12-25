import { useState } from 'react';
import { RUSK_DEAL, RUSK_SERVICES, type RuskService } from '../../game/config/ruskDeal';
import { money } from '../../game/format';
import { askFor } from '../../game/rusk/ruskDeal';
import { useGame } from '../../state/useGame';
import { capAmount } from '../common/capAmount';
import './RuskDealForm.css';

/** Pick what you pay Rusk for, hear his price, and haggle. */
export function RuskDealForm() {
  const { state: s, play } = useGame();
  const { rusk } = s;
  const [picked, setPicked] = useState<RuskService[]>(rusk.services ?? ['warnings', 'cover']);
  const [offer, setOffer] = useState('');
  const t = rusk.talk;

  if (s.day < (rusk.sulkUntil ?? 0)) return <p className="hint">Rusk won't talk terms until day {rusk.sulkUntil}.</p>;

  if (t) {
    const amount = Math.round(Number(offer) || 0);
    const left = RUSK_DEAL.tries - t.tries;
    return (
      <div className="rusk-deal">
        <p><b>Rusk wants {money(t.ask)} every week</b> for {RUSK_SERVICES.filter(x => t.services.includes(x.id)).map(x => x.label.toLowerCase()).join(', ')}.</p>
        <div className="offer">
          <label>Your offer<input inputMode="numeric" autoComplete="off" value={offer} placeholder={String(t.ask)} onChange={e => setOffer(capAmount(e.target.value, t.ask))} /></label>
          <button disabled={!amount} onClick={() => play({ type: 'ruskDeal', action: 'offer', amount })}>Make the offer</button>
        </div>
        <p className="hint">The more you have on him, the lower he'll go. Lowball him {left} more time{left === 1 ? '' : 's'} and he stops talking.</p>
        <div className="button-row">
          <button className="hot" onClick={() => play({ type: 'ruskDeal', action: 'accept' })}>Take his price</button>
          <button onClick={() => play({ type: 'ruskDeal', action: 'walk' })}>Never mind</button>
        </div>
      </div>
    );
  }

  const toggle = (id: RuskService) => setPicked(picked.includes(id) ? picked.filter(p => p !== id) : [...picked, id]);
  return (
    <div className="rusk-deal">
      <p><b>What he can do for you</b></p>
      <div className="services">
        {RUSK_SERVICES.map(x => (
          <label key={x.id}>
            <input type="checkbox" checked={picked.includes(x.id)} onChange={() => toggle(x.id)} />
            <span><b>{x.label}</b><small>{x.about}</small></span>
          </label>
        ))}
      </div>
      <div className="button-row">
        <button className="hot" disabled={!picked.length} onClick={() => play({ type: 'ruskDeal', action: 'ask', services: picked })}>Ask his price{picked.length ? `, about ${money(askFor(s, picked))} a week` : ''}</button>
      </div>
    </div>
  );
}
