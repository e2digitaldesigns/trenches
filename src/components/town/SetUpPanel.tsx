import { BODEGAS } from '../../game/config/bodegas';
import { HURTS, RAT, type Hurt } from '../../game/config/rat';
import { placeById } from '../../game/config/places';
import { strongest } from '../../game/crew/muscle';
import { money } from '../../game/format';
import { askCost, bountyAsk, bountyTruth, hitterCost, suspectName } from '../../game/town/rat';
import { useState } from 'react';
import { capAmount } from '../common/capAmount';
import { useGame } from '../../state/useGame';
import './SetUpPanel.css';

/** Somebody tipped off narcotics. Find out who, and settle it. */
export function SetUpPanel() {
  const { state: s, play } = useGame();
  const [bounty, setBounty] = useState('');
  const setUp = s.town.setUp;
  if (!setUp) return null;
  const offer = Math.round(Number(bounty) || 0);
  const spot = BODEGAS[setUp.place]!;
  const funds = s.cash + s.bank;
  const suspect = suspectName(s);
  const muscle = strongest(s);
  const hitter = hitterCost(s);
  return (
    <section className="set-up" aria-label="Somebody set you up">
      <h2>Somebody set you up</h2>
      <p>On day {setUp.day}, narcotics was waiting at {spot.name} in {placeById(setUp.place).name}. You lost {money(setUp.loss)} worth of product, and the street saw it.</p>
      {!suspect ? (
        <>
          <div className="bounty">
            <label>Put a bounty out for a name<input inputMode="numeric" autoComplete="off" value={bounty} placeholder={String(bountyAsk(s))} onChange={e => setBounty(capAmount(e.target.value, funds))} /></label>
            <button className="hot" disabled={!offer || funds < offer} onClick={() => play({ type: 'rat', action: 'bounty', amount: offer })}>Put up {offer ? money(offer) : 'the money'}</button>
          </div>
          <p className="hint">{offer ? `About a ${Math.round(bountyTruth(s, offer) * 100)}% chance the name that comes back is the right one.` : `Around ${money(bountyAsk(s))} gets taken seriously, and the whole street hears you're coming. Put up less and people sell you whatever name gets them paid.`}</p>
          <div className="button-row">
            <button disabled={funds < askCost(s)} onClick={() => play({ type: 'rat', action: 'ask' })}>Just ask around, {money(askCost(s))}</button>
            <button onClick={() => play({ type: 'rat', action: 'drop' })}>Let it go</button>
          </div>
        </>
      ) : (
        <>
          <p><b>The word is it was {suspect}.</b> Word on the street isn't always right.</p>
          <div className="button-row">
            {setUp.suspect === 'owner' && (Object.keys(HURTS) as Hurt[]).map(how => (
              <button key={how} disabled={!muscle} onClick={() => play({ type: 'rat', action: 'hurt', how })}>{HURTS[how].label}</button>
            ))}
            {setUp.suspect === 'rusk' && !s.rusk.dead && (
              <button disabled={s.rusk.leverage < RAT.tapeLeverage} title={s.rusk.leverage < RAT.tapeLeverage ? 'You need the upper hand on him' : undefined} onClick={() => play({ type: 'rat', action: 'tape' })}>Remind him about the tape</button>
            )}
            <button disabled={funds < hitter} onClick={() => play({ type: 'rat', action: 'hitter' })}>Call in a hitter from out of town, {money(hitter)}</button>
            <button onClick={() => play({ type: 'rat', action: 'drop' })}>Let it go</button>
          </div>
          <p className="hint">
            {setUp.suspect === 'owner'
              ? `${muscle ? `${muscle.name} can handle ${spot.owner}.` : 'You need muscle to lean on him yourself.'} The harder you hit, the more he pays back and the more respect you win back, but the cops notice and the other bodega owners get nervous. Kill him and the neighborhood turns on you, and his family might sell you the store.`
              : "You don't send your own muscle after a cop. A hitter from out of town is clean, unless it gets traced back to you. Then every cop in the city comes looking."}
          </p>
        </>
      )}
    </section>
  );
}
