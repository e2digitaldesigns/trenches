import { useState } from 'react';
import { BODEGAS } from '../../game/config/bodegas';
import { HIT_STYLES, HITTERS, type HitStyle, type HitterId } from '../../game/config/rat';
import { money } from '../../game/format';
import { hitterCost } from '../../game/town/rat';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import './HitterDialog.css';

interface Props {
  onClose: () => void;
}

/** Pick a hitter from out of town, and how it goes down. */
export function HitterDialog({ onClose }: Props) {
  const { state: s, play } = useGame();
  const [who, setWho] = useState<HitterId>('philly');
  const [how, setHow] = useState<HitStyle>('robbery');
  const setUp = s.town.setUp;
  if (!setUp?.suspect) return null;
  const target = setUp.suspect === 'rusk' ? 'Detective Rusk' : BODEGAS[setUp.place]!.owner;
  const cost = hitterCost(s, who, how);
  const funds = s.cash + s.bank;
  return (
    <Dialog onClose={onClose}>
      <h2>A hitter for {target}</h2>
      <h3>Who you call</h3>
      <div className="hit-choices">
        {(Object.keys(HITTERS) as HitterId[]).map(id => {
          const h = HITTERS[id];
          return (
            <label key={id} className={who === id ? 'picked' : undefined}>
              <input type="radio" name="hitter" checked={who === id} onChange={() => setWho(id)} />
              <span><b>{h.name}, {money(hitterCost(s, id, how))}</b><small>{h.about}</small><small><i>{h.terms}</i></small></span>
            </label>
          );
        })}
      </div>
      <h3>How it goes down</h3>
      <div className="hit-choices">
        {(Object.keys(HIT_STYLES) as HitStyle[]).map(id => (
          <label key={id} className={how === id ? 'picked' : undefined}>
            <input type="radio" name="style" checked={how === id} onChange={() => setHow(id)} />
            <span><b>{HIT_STYLES[id].label}</b><small>{HIT_STYLES[id].about}</small></span>
          </label>
        ))}
      </div>
      <div className="dialog-buttons">
        <button onClick={onClose}>Not now</button>
        <button className="hot" disabled={funds < cost} onClick={() => { play({ type: 'rat', action: 'hitter', who, how }); onClose(); }}>Make the call, {money(cost)}</button>
      </div>
    </Dialog>
  );
}
