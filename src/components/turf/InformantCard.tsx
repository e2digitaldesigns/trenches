import { RUNNERS } from '../../game/config/turf';
import { TIES } from '../../game/config/connections';
import { findPerson } from '../../game/crew/connections';
import { guardsAround } from '../../game/crew/muscle';
import { money, percent, wholePercent } from '../../game/format';
import { canPayRunner, caughtOdds, payAgainOn, runnerPrice, runnerQuality, watcher } from '../../game/turf/informants';
import type { Informant, PlaceId, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import { GuardPicker } from './GuardPicker';

interface Props {
  place: PlaceId;
  turf: Turf;
  informant: Informant;
}

/** One of their runners, and what you can do to get them talking. Nothing here says when their boss is behind it. */
export function InformantCard({ place, turf, informant }: Props) {
  const { state: s, play } = useGame();
  const { name, talked, paid, next } = informant;
  const guard = watcher(s, place);
  const cost = runnerPrice(s);
  const { protect, rough } = RUNNERS;
  const [paidOdds, protectedOdds] = (['pay', 'protect'] as const).map(from => wholePercent(runnerQuality(from, informant).truth));
  const friend = informant.through === undefined ? undefined : findPerson(s, informant.through);
  return (
    <div className="sources">
      <div className="source">
        <p><b>{name}</b></p>
        <p>{friend && informant.how ? `${friend.name}'s ${TIES[informant.how].label}.` : 'Runs a corner for them.'} {talked === undefined ? "Hasn't told you anything yet." : `Last talked to you on day ${talked}. Every day, there's about a ${percent(caughtOdds(place, guard))} chance their boss finds out.`}</p>
        {paid !== undefined && <small>You paid. You should hear something by day {paid}.</small>}
        {guard && <small>{guard.name} is protecting them. They'll talk {talked === undefined ? '' : 'again '}on day {next}, and each answer is right about {protectedOdds} of the time.</small>}
        {guard && <button onClick={() => play({ type: 'guard', id: guard.id, who: null })}>Take {guard.name} off them</button>}
      </div>
      {!guard && paid === undefined && (
        <div className="source">
          <p><b>Pay them</b></p>
          <p>They tell you what they know tomorrow, and you can pay them again after that. Each answer is right about {paidOdds} of the time.</p>
          {canPayRunner(s, place, turf)
            ? <button disabled={s.cash + s.bank < cost} onClick={() => play({ type: 'payRunner', place })}>Pay {name}, {money(cost)}</button>
            : <small>They'll take your money again on day {payAgainOn(turf)}.</small>}
        </div>
      )}
      {!guard && (
        <div className="source">
          <p><b>Protect them</b></p>
          <p>Costs nothing, but the guard can't do anything else. They talk every {protect.every} days while the guard is there, and each answer is right about {protectedOdds} of the time.</p>
          <GuardPicker
            label="Who looks after them?" button="Protect them" onPick={id => play({ type: 'protectRunner', place, guard: id })}
            note={g => `With ${g.name} there, the chance their boss finds out is about ${percent(caughtOdds(place, g))} a day instead of ${percent(caughtOdds(place))}.`}
          />
        </div>
      )}
      {!guard && (
        <div className="source">
          <p><b>Rough them up</b></p>
          <p>Free, and you hear right away. But people say anything to make it stop, so each answer is right about {wholePercent(rough.truth)} of the time. You won't get anything else out of them, and there's about a {wholePercent(rough.foundOut)} chance the crew finds out and comes for you.{friend && ` ${friend.name} won't forget it.`}</p>
          <button disabled={!guardsAround(s).length} onClick={() => play({ type: 'roughUpRunner', place })}>{guardsAround(s).length ? `Rough up ${name}` : "You need a guard who isn't busy"}</button>
        </div>
      )}
      <button onClick={() => play({ type: 'dropRunner', place })}>Stop talking to {name}</button>
    </div>
  );
}
