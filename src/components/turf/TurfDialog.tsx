import { placeById } from '../../game/config/places';
import { TURF, rivalAt } from '../../game/config/turf';
import { strengthRange } from '../../game/turf/guess';
import { might } from '../../game/turf/might';
import { turfAt } from '../../game/turf/turf';
import type { TurfMeeting } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { GoonsScene } from '../scene/GoonsScene';

interface Props {
  meeting: TurfMeeting;
}

/** A rival boss noticed your runner on his corners. */
export function TurfDialog({ meeting: { place } }: Props) {
  const { state: s, play } = useGame();
  const rival = rivalAt(place);
  const turf = turfAt(s, place);
  if (!rival || !turf) return null;
  const name = placeById(place).name.replace('The ', 'the ');
  const range = strengthRange(s, turf);
  const yours = might(s);
  const talk = !range ? "You don't know how strong his crew is." : yours >= range[1] ? 'You think his crew is weaker than yours.' : yours < range[0] ? 'You think his crew is stronger than yours.' : "You can't tell if his crew is stronger than yours.";
  return (
    <Dialog>
      <GoonsScene count={2} />
      <h2>{rival.boss} wants a word</h2>
      <p>
        "{name} belongs to {rival.crew}. Your runner is on my corners." {rival.about} {talk}
      </p>
      <div className="choices">
        <button className="hot" onClick={() => play({ type: 'turf', choice: 'pay' })}>Pay him {Math.round(rival.toll * 100)}% of what you sell here</button>
        <button disabled={!rival.splits} onClick={() => play({ type: 'turf', choice: 'split' })}>{rival.splits ? 'Split the corners' : "He won't split"}</button>
        <button onClick={() => play({ type: 'turf', choice: 'leave' })}>Pull your people out</button>
        <button onClick={() => play({ type: 'turf', choice: 'refuse' })}>Tell him to get lost</button>
      </div>
      <p className="hint">
        Splitting is free, but your runners here sell {Math.round((1 - TURF.split) * 100)}% less. Telling him no means war: he undercuts you here, comes for you, your runners and your stash anywhere in the city, and every fight brings the cops. If he's losing, his supplier sends people. If you're strong enough, you can take him out or bring him in to work for you.
      </p>
    </Dialog>
  );
}
