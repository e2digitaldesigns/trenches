import { useState } from 'react';
import { crewName, guardsAround } from '../../game/crew/muscle';
import type { Guard } from '../../game/types';
import { useGame } from '../../state/useGame';
import './GuardPicker.css';

interface Props {
  label: string;
  button: string;
  /** What picking this guard would mean. */
  note?: (guard: Guard) => string;
  onPick: (id: number) => void;
}

/** Pick one guard for a job. Whoever has nobody to guard comes first. */
export function GuardPicker({ label, button, note, onPick }: Props) {
  const { state: s } = useGame();
  const guards = guardsAround(s).sort((a, b) => Number(a.guards !== null) - Number(b.guards !== null) || b.strength - a.strength);
  const [picked, setPicked] = useState<number | null>(null);
  const guard = guards.find(g => g.id === picked) ?? guards[0];
  if (!guard) return <small>You need a guard who isn't busy.</small>;
  const { guards: who } = guard;
  return (
    <>
      <div className="guard-picker">
        <label>{label}
          <select value={guard.id} onChange={e => setPicked(Number(e.target.value))}>
            {guards.map(g => <option key={g.id} value={g.id}>{g.name}, strength {g.strength}</option>)}
          </select>
        </label>
        <button onClick={() => onPick(guard.id)}>{button}</button>
      </div>
      <small>{who === null ? `${guard.name} isn't guarding anyone.` : `${guard.name} is guarding ${who === 'you' ? 'you' : crewName(s, who)} now.`}{note && ` ${note(guard)}`}</small>
    </>
  );
}
