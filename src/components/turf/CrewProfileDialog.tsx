import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { TURF, rivalAt } from '../../game/config/turf';
import { percent, rangeText, shortMoney, wholePercent } from '../../game/format';
import { backupRange, helpRange, isKnown, reachRange, strengthRange } from '../../game/turf/guess';
import { might } from '../../game/turf/might';
import { peacePrice, turfAt } from '../../game/turf/turf';
import type { GameState, PlaceId, Turf } from '../../game/types';
import { incomeReport } from '../../game/turf/reports';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import './CrewProfileDialog.css';
import { CrewTalk } from './CrewTalk';

interface Props {
  place: PlaceId;
  onClose: () => void;
}

const STANDING: Record<Turf['status'], string> = {
  quiet: 'No dealings yet', paying: 'You pay their cut', split: 'You split the corners', war: 'At war', gone: 'Finished', joined: 'Works for you',
};

/** What their supplier is doing for them. */
function supplierLine(turf: Turf): string {
  const { status, help, helpOn } = turf;
  const range = backupRange(turf);
  const left = helpRange(turf);
  if (status !== 'war' || helpOn === undefined) return range ? `Could send ${rangeText(range)} strength in a war` : 'Not enough information';
  if (help === undefined) return `Sending ${range ? `${rangeText(range)} strength` : 'people'}, here day ${helpOn}`;
  if (!help) return 'Sent people, and you beat them';
  return left ? `Sent people, ${rangeText(left)} strength left` : "Sent people, and you don't know how many";
}

/** The real number if you know it, or what you think. */
const strengthText = (s: GameState, turf: Turf) => {
  const range = strengthRange(s, turf);
  if (!range) return turf.above === undefined ? 'Not enough information' : `More than ${turf.above}`;
  return isKnown(turf) ? `${rangeText(range)}, was ${turf.start} at the start` : `${rangeText(range)}, you think`;
};

/** Who a crew is, who's behind them, and what a war with them could cost. */
export function CrewProfileDialog({ place, onClose }: Props) {
  const { state: s } = useGame();
  const rival = rivalAt(place);
  const turf = turfAt(s, place);
  if (!rival || !turf) return null;
  const where = placeById(place).name;
  const { status } = turf;
  const over = status === 'gone' || status === 'joined';
  const [reach, backup] = [reachRange(s, place, turf), backupRange(turf)];
  const income = incomeReport(s, turf)?.income;
  const facts = [
    { name: 'Runs', value: where },
    { name: 'Sells', value: goodById(rival.good).name },
    { name: 'With you', value: STANDING[status] },
    { name: 'Strength', value: status === 'gone' ? 'None left' : strengthText(s, turf) },
    ...(over || isKnown(turf) ? [] : [{ name: 'Make a week', value: income ? `${rangeText(income, shortMoney)}, you think` : 'Not enough information' }]),
    ...(over ? [] : [{ name: 'Supplier', value: supplierLine(turf) }, { name: 'Your strength', value: `${might(s)} with every guard` }]),
  ];
  return (
    <Dialog onClose={onClose}>
      <h2>{rival.boss}, {rival.crew}</h2>
      <p>{rival.about}</p>
      <dl className="crew-facts">{facts.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      {!isKnown(turf) && <p className="hint">{strengthRange(s, turf) || backupRange(turf) ? 'Any number here is your best guess. It can be wrong, and it gets old.' : 'Ask around below, or beat them in a fight and your people get a look at them.'}</p>}
      {turf.open && !over && <p className="hint">These are the real numbers, because this war started before strength was hidden. There's nothing to ask about until it's over.</p>}
      {!isKnown(turf) && <CrewTalk place={place} turf={turf} />}
      {!over && (
        <>
          <h3>{status === 'war' ? 'What this war can cost you' : 'What a war could cost you'}</h3>
          <ul className="crew-costs">
            <li>{reach ? `Around ${rangeText(reach, wholePercent)} of days, they` : 'Any day, they can'} come for you, a runner in another borough or your stash.</li>
            <li>Your runners in {where} sell {percent(1 - TURF.warSales)} less, and can be hit any day.</li>
            <li>A star every time you hit them.</li>
            {(status !== 'war' || turf.helpOn === undefined) && <li>At half the strength they started with, they call their supplier. {backup ? `That could be ${rangeText(backup)} more to get through.` : "You don't know how many people that is."}</li>}
            <li>{status === 'war' ? `${shortMoney(peacePrice(turf))} to make peace.` : 'Around two weeks of what they make, to get peace.'} Every boss has his own idea of what he's worth, so a price is only a hint at what they make.</li>
          </ul>
        </>
      )}
      <div className="dialog-buttons"><button className="hot" onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
