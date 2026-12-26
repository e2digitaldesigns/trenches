import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { TURF, rivalAt } from '../../game/config/turf';
import { percent, shortMoney } from '../../game/format';
import { might } from '../../game/turf/might';
import { peacePrice, reachOdds, turfAt } from '../../game/turf/turf';
import type { PlaceId, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import './CrewProfileDialog.css';

interface Props {
  place: PlaceId;
  onClose: () => void;
}

const STANDING: Record<Turf['status'], string> = {
  quiet: 'No dealings yet', paying: 'You pay their cut', split: 'You split the corners', war: 'At war', gone: 'Finished', joined: 'Works for you',
};

/** What their supplier is doing for them. */
function supplierLine({ status, help, helpOn }: Turf, backup: number): string {
  if (status !== 'war' || helpOn === undefined) return `Can send ${backup} strength in a war`;
  if (help === undefined) return `Sending ${backup} strength, here day ${helpOn}`;
  return help ? `Sent people, ${help} strength left` : 'Sent people, and you beat them';
}

/** Who a crew is, who's behind them, and what a war with them could cost. */
export function CrewProfileDialog({ place, onClose }: Props) {
  const { state: s } = useGame();
  const rival = rivalAt(place);
  const turf = turfAt(s, place);
  if (!rival || !turf) return null;
  const where = placeById(place).name;
  const { status } = turf;
  const over = status === 'gone' || status === 'joined';
  const facts = [
    { name: 'Runs', value: where },
    { name: 'Sells', value: goodById(rival.good).name },
    { name: 'With you', value: STANDING[status] },
    { name: 'Strength', value: status === 'gone' ? 'None left' : `${turf.strength}, was ${rival.strength} at the start` },
    ...(over ? [] : [{ name: 'Supplier', value: supplierLine(turf, rival.backup) }, { name: 'Your strength', value: `${might(s)} with every guard` }]),
  ];
  return (
    <Dialog onClose={onClose}>
      <h2>{rival.boss}, {rival.crew}</h2>
      <p>{rival.about}</p>
      <dl className="crew-facts">{facts.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      {!over && (
        <>
          <h3>{status === 'war' ? 'What this war can cost you' : 'What a war could cost you'}</h3>
          <ul className="crew-costs">
            <li>Around {Math.round(reachOdds(place, turf) * 100)}% of days, they come for you, a runner in another borough or your stash.</li>
            <li>Your runners in {where} sell {percent(1 - TURF.warSales)} less, and can be hit any day.</li>
            <li>A star every time you hit them.</li>
            {(status !== 'war' || turf.helpOn === undefined) && <li>At half the strength they started with, they call their supplier. That's {rival.backup} more to get through.</li>}
            <li>{shortMoney(peacePrice(turf))} to make peace.</li>
          </ul>
        </>
      )}
      <div className="dialog-buttons"><button className="hot" onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
