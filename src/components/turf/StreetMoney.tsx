import { useState } from 'react';
import { bestConnected, streetReach } from '../../game/crew/connections';
import { money, wholePercent } from '../../game/format';
import { bestOffer, leastOffer, offerSize, quality, seriousOffer, type AskAbout } from '../../game/turf/streetMoney';
import type { PlaceId } from '../../game/types';
import { useGame } from '../../state/useGame';
import { capAmount } from '../common/capAmount';
import './StreetMoney.css';

interface Props {
  place: PlaceId;
  about: AskAbout;
}

const BUTTON: Record<AskAbout, string> = { crew: 'Put money on the street', loss: 'Find out what went wrong' };

/** Name an amount, and see how much it gets you before you pay. */
export function StreetMoney({ place, about }: Props) {
  const { state: s, play } = useGame();
  const funds = s.cash + s.bank;
  const [serious, least] = [seriousOffer(s, about), leastOffer(s, about)];
  const [typed, setTyped] = useState(() => String(Math.min(serious, funds)));
  const offer = Number(typed) || 0;
  const best = bestOffer(s, about);
  const { half, truth } = quality(offerSize(s, about, offer));
  const hint = funds < least
    ? `Nobody talks for less than ${money(least)}.`
    : offer < least
      ? `Nobody talks for less than ${money(least)}. Around ${money(serious)} is a serious offer.`
      : `Each answer is right about ${wholePercent(truth)} of the time, and their strength comes back about ${half * 2} wide. ${offer >= best ? 'More money than this gets you nothing extra.' : `${money(serious)} is a serious offer, and ${money(best)} gets you the best there is.`}`;
  const friend = bestConnected(s);
  return (
    <div className="street-money">
      <div className="street-offer">
        <label>How much?<input inputMode="numeric" autoComplete="off" value={typed} onChange={e => setTyped(capAmount(e.target.value, funds))} /></label>
        <button className="hot" disabled={offer < least || funds < offer} onClick={() => play({ type: 'streetMoney', place, about, amount: offer })}>{BUTTON[about]}</button>
      </div>
      <p className="hint">{hint}{friend && ` ${friend.name} knows people, so your money goes ${wholePercent(streetReach(s) - 1)} further.`}</p>
    </div>
  );
}
