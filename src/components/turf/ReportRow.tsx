import { rangeText, shortMoney } from '../../game/format';
import { strengthFrom, type ReportState } from '../../game/turf/reports';
import { WHY } from '../../game/turf/reportText';
import type { CrewReport, PlaceId, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  place: PlaceId;
  turf: Turf;
  report: CrewReport;
  inUse: boolean;
}

/** Why you can't go by a report's strength anymore. */
const noUse = (state: ReportState, above?: number): string | null => {
  switch (state) {
    case 'old': return 'Too old to use for their strength';
    case 'beaten': return "From before you beat them, so their strength isn't this anymore";
    case 'ruledOut': return `He turned you down, so you know they're stronger than ${above}`;
    default: return null;
  }
};

/** What one person said, and when. */
export function ReportRow({ place, turf, report, inUse }: Props) {
  const { state: s, play } = useGame();
  const { id, from, who, day, about, income, backup, left, why } = report;
  const { state, range } = strengthFrom(s, turf, report);
  const over = noUse(state, turf.above);
  const facts = [
    range && { name: from === 'loss' ? 'Strength, without their supplier' : 'Strength', value: rangeText(range) },
    income && { name: 'Make a week', value: rangeText(income, shortMoney) },
    backup && { name: from === 'loss' ? "Their supplier's people" : 'Supplier could send', value: rangeText(backup) },
    left && { name: "Supplier's people left", value: left[1] ? rangeText(left) : 'None' },
  ].filter(fact => !!fact);
  return (
    <div className={`report${inUse ? ' in-use' : ''}${over ? ' over' : ''}`}>
      <p className="report-who"><b>{who}</b><span>Day {day}{about === day ? '' : `, about day ${about}`}</span></p>
      {why && <p>{WHY[why]}</p>}
      <dl className="crew-facts">{facts.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      {over && <small>{over}</small>}
      {inUse && <small className="report-using">You're going by this one</small>}
      {state === 'good' && !inUse && <button onClick={() => play({ type: 'trustReport', place, id })}>Go with this one</button>}
      {state === 'good' && inUse && turf.trusted !== id && !!turf.reports?.[1] && <button onClick={() => play({ type: 'trustReport', place, id })}>Stick with this one</button>}
    </div>
  );
}
