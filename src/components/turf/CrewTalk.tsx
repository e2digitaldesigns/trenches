import { STREET_MONEY } from '../../game/config/turf';
import { canAskAround, canAskWhy } from '../../game/turf/streetMoney';
import type { PlaceId, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import { AskSources } from './AskSources';
import { ReportList } from './ReportList';
import { StreetMoney } from './StreetMoney';
import { TheirRunner } from './TheirRunner';

interface Props {
  place: PlaceId;
  turf: Turf;
}

/** Paying to find out about a crew, and everything you've heard so far. */
export function CrewTalk({ place, turf }: Props) {
  const { state: s } = useGame();
  const { asking, askingWhy, askAgain, lost } = turf;
  return (
    <>
      {(canAskWhy(s, turf) || askingWhy) && (
        <>
          <h3>You lost to them on day {lost?.day}</h3>
          {askingWhy
            ? <p>Your money's on the street. Somebody should tell you why by day {askingWhy.due}.</p>
            : <><p>People saw it, so finding out why costs half. They'll talk about it through day {lost!.day + STREET_MONEY.loss.days}.</p><StreetMoney place={place} about="loss" /></>}
        </>
      )}
      <h3>Find out more</h3>
      {asking
        ? <p>Your money's on the street. Somebody should talk by day {asking.due}.</p>
        : canAskAround(s, turf)
          ? <><p>See who talks. Tomorrow you hear how strong they are, what they make and what their supplier can send. Any of it can be wrong.</p><StreetMoney place={place} about="crew" /></>
          : <p>People need a few days. You can put money out about them again on day {askAgain}.</p>}
      <AskSources place={place} turf={turf} />
      <TheirRunner place={place} turf={turf} />
      <ReportList place={place} turf={turf} />
    </>
  );
}
