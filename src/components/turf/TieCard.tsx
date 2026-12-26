import { TIES } from '../../game/config/connections';
import { findRunner } from '../../game/crew/members';
import { runnerQuality } from '../../game/turf/informants';
import { wholePercent } from '../../game/format';
import type { PlaceId, Tie } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  place: PlaceId;
  person: { id: number; name: string; knows: Tie };
  /** Whether you could talk to them today. */
  free: boolean;
}

/** One of your people who knows somebody in this crew. A way in for you, and for them. */
export function TieCard({ place, person: { id, name, knows }, free }: Props) {
  const { state: s, play } = useGame();
  const { how, name: friend } = knows;
  const talking = s.turf[place]?.informant?.through === id;
  const [paid, protectedOdds] = (['pay', 'protect'] as const).map(from => wholePercent(runnerQuality(from, { name: friend, how }).truth));
  return (
    <div className="source">
      <p><b>{name} knows {friend}</b></p>
      <p>
        {friend} is {name}'s {TIES[how].label}. {talking ? "That's who you're talking to." : `Each answer would be right about ${paid} of the time if you pay, or ${protectedOdds} if you protect them.`} It works both ways: {friend} could be asking {name} about you.
      </p>
      {free && <button onClick={() => play({ type: 'callTie', place, person: id })}>Have {name} call {friend}</button>}
      <button onClick={() => play({ type: 'cutTie', person: id })}>Tell {name} to stay away from {friend}</button>
      {findRunner(s, id) && <small>{name} won't like that, and will like it even less if {friend} gets hurt over you.</small>}
    </div>
  );
}
