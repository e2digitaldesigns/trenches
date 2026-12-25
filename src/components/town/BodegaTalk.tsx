import { useState } from 'react';
import { BODEGA, BODEGAS } from '../../game/config/bodegas';
import { strongest } from '../../game/crew/muscle';
import { money } from '../../game/format';
import { pct, rentFor, roomChoices, upFront } from '../../game/town/bodegaDeals';
import { bodegaAt, hasDeal } from '../../game/town/bodegas';
import { useGame } from '../../state/useGame';
import { capAmount } from '../common/capAmount';
import './BodegaTalk.css';

/** Asking a bodega owner for room, and haggling over his terms. */
export function BodegaTalk() {
  const { state: s, play } = useGame();
  const spot = BODEGAS[s.at]!;
  const b = bodegaAt(s);
  const t = b.talk;
  const [rent, setRent] = useState('');
  const [cut, setCut] = useState('');
  const funds = s.cash + s.bank;

  if (s.day < (b.walkedUntil ?? 0)) return <p className="hint">{spot.owner} won't talk to you until day {b.walkedUntil}.</p>;

  if (!t) {
    const sizes = roomChoices(s);
    if (!sizes.length) return hasDeal(b) ? <p className="hint">That's all the room {spot.owner} has.</p> : null;
    return (
      <div className="bodega-talk">
        <p>{hasDeal(b) ? `Ask ${spot.owner} for more room. His store holds ${spot.size} at most.` : `${spot.owner} hasn't worked with you before. His store can hold up to ${spot.size}. How much room do you want?`}</p>
        <div className="button-row">
          {sizes.map(n => <button key={n} onClick={() => play({ type: 'bodegaDeal', action: 'open', room: n })}>{n} spaces, about {money(rentFor(s, n))} a week</button>)}
        </div>
      </div>
    );
  }

  const fee = upFront(b, t.rent);
  const offerRent = Math.round(Number(rent) || 0);
  const offerCut = (Number(cut) || 0) / 100;
  const fair = rent !== '' && cut !== '' && offerRent <= t.rent && offerCut <= t.cut;
  const offerFee = upFront(b, offerRent);
  const muscle = strongest(s);
  return (
    <div className="bodega-talk">
      <p><b>{spot.owner} wants {money(t.rent)} a week and {pct(t.cut)} of whatever you leave</b>, for {t.room} spaces{fee ? `, plus ${money(fee)} up front` : ''}.</p>
      <div className="talk-fields">
        <label>Your weekly offer<input inputMode="numeric" autoComplete="off" value={rent} placeholder={String(t.rent)} onChange={e => setRent(capAmount(e.target.value, t.rent))} /></label>
        <label>Your cut, %<input inputMode="decimal" autoComplete="off" value={cut} placeholder={String(Math.round(t.cut * 1000) / 10)} onChange={e => setCut(e.target.value.replace(/[^\d.]/g, ''))} /></label>
      </div>
      <p className="hint">Lowball him too often and he'll walk. {BODEGA.tries - t.tries} offer{BODEGA.tries - t.tries === 1 ? '' : 's'} left before he's had enough.</p>
      <div className="button-row">
        <button disabled={!fair || funds < offerFee} onClick={() => play({ type: 'bodegaDeal', action: 'offer', rent: offerRent, cut: offerCut })}>Make the offer</button>
        <button className="hot" disabled={funds < fee} onClick={() => play({ type: 'bodegaDeal', action: 'accept' })}>Take his terms</button>
        <button disabled={!muscle} title={muscle ? undefined : 'You need muscle for this'} onClick={() => play({ type: 'bodegaDeal', action: 'lean' })}>{muscle ? `Send ${muscle.name} to lean on him` : 'Lean on him (needs muscle)'}</button>
        <button onClick={() => play({ type: 'bodegaDeal', action: 'walk' })}>Walk away</button>
      </div>
      {muscle && <p className="hint">Leaning on him gets you a much better price, but he won't trust you after. A bitter owner skims more, and he might call the cops on you himself.</p>}
    </div>
  );
}
