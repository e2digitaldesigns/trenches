import { useState } from 'react';
import { TURF, rivalAt } from '../../game/config/turf';
import { crewName, guardsAround, guardsOf } from '../../game/crew/muscle';
import { listNames, rangeText, wholePercent } from '../../game/format';
import { crewRange, isKnown, oddsRange } from '../../game/turf/guess';
import { might } from '../../game/turf/might';
import { turfAt } from '../../game/turf/turf';
import type { Guard, PlaceId } from '../../game/types';
import { useGame } from '../../state/useGame';
import '../crew/GuardDialog.css';
import { Dialog } from '../dialogs/Dialog';
import { unknownText } from './unknownText';

interface Props {
  place: PlaceId;
  onClose: () => void;
}

/** Pick which guards go. Whoever they protect is on their own until they're back. */
export function HitCrewDialog({ place, onClose }: Props) {
  const { state: s, play } = useGame();
  const around = guardsAround(s);
  const [picked, setPicked] = useState<number[]>(() => around.map(g => g.id));
  const rival = rivalAt(place);
  const turf = turfAt(s, place);
  if (!rival || !turf) return null;
  const team = around.filter(g => picked.includes(g.id));
  const [range, odds, yours] = [crewRange(s, turf), oddsRange(s, turf, team), might(s, team)];
  const nameOf = ({ guards }: Guard) => (guards === 'you' ? 'you' : guards === null ? '' : crewName(s, guards) ?? '');
  const leftAlone = team.filter(g => guardsOf(s, g.guards).every(other => team.includes(other))).map(nameOf).filter(Boolean);
  const exposed = [...new Set(leftAlone)];
  const toggle = (id: number) => setPicked(ids => (ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]));
  return (
    <Dialog onClose={onClose}>
      <h2>Hit {rival.crew}</h2>
      <p>
        {range && odds
          ? <>{isKnown(turf) ? 'Their strength is' : 'You think their strength is'} {rangeText(range)}. Yours is {yours} with the guards you picked. {isKnown(turf) ? 'You have a' : 'If that\'s right, you have a'} {rangeText(odds, wholePercent)} chance.</>
          : <>{unknownText(turf)} Yours is {yours} with the guards you picked. There's no telling what your chances are.</>}
      </p>
      <h3>Who goes?</h3>
      <div className="guard-choices">
        {around.map(g => (
          <button key={g.id} aria-pressed={picked.includes(g.id)} onClick={() => toggle(g.id)}>
            <b>{g.name}</b><small>Strength {g.strength}. {nameOf(g) ? `Guarding ${nameOf(g)}` : 'Not guarding anyone'}</small>
          </button>
        ))}
      </div>
      {!around.length && <p>You have no guards around. It would just be you.</p>}
      <p className="hint">
        They're gone for {TURF.hitGap} days. {exposed.length ? `Until they're back, nobody protects ${listNames(exposed)}.` : 'Everyone you protect still has somebody.'} Win or lose, it costs you a star. If you lose, one of them might not come back.
      </p>
      <div className="dialog-buttons">
        <button onClick={onClose}>Not now</button>
        <button className="hot" disabled={s.day < turf.nextHit} onClick={() => { play({ type: 'hitCrew', place, guards: team.map(g => g.id) }); onClose(); }}>Hit them</button>
      </div>
    </Dialog>
  );
}
