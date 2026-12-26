import { TIES } from '../../game/config/connections';
import { rivalAt } from '../../game/config/turf';
import { adviceADay, rightOdds } from '../../game/consigliere/advise';
import { cutShare } from '../../game/consigliere/hire';
import { percent } from '../../game/format';
import type { Consigliere } from '../../game/types';
import { RatingBar } from '../common/RatingBar';
import './CompareConsiglieres.css';

interface Props {
  current: Consigliere;
  candidate: Consigliere;
  onHire: () => void;
}

/** The one you have next to the one looking for work, so you can see if the switch is worth it. */
export function CompareConsiglieres({ current, candidate, onHire }: Props) {
  const both = [current, candidate];
  return (
    <table className="compare">
      <thead>
        <tr>
          <td />
          <th scope="col"><small>Works for you</small>{current.name}</th>
          <th scope="col"><small>Looking for work</small>{candidate.name}</th>
        </tr>
      </thead>
      <tbody>
        <tr><th scope="row">Skill</th>{both.map(c => <td key={c.id}><RatingBar value={c.skill} /></td>)}</tr>
        <tr><th scope="row">Connections</th>{both.map(c => <td key={c.id}><RatingBar value={c.connections} />{c.knows && <small>{c.knows.name}, {TIES[c.knows.how].label}, in {rivalAt(c.knows.place)!.crew}</small>}</td>)}</tr>
        <tr><th scope="row">Advice a day</th>{both.map(c => <td key={c.id}>Up to {adviceADay(c)}</td>)}</tr>
        <tr><th scope="row">Advice is right</th>{both.map(c => <td key={c.id}>{percent(rightOdds(c))}</td>)}</tr>
        <tr><th scope="row">Cut of earnings</th>{both.map(c => <td key={c.id}>{percent(cutShare(c))}</td>)}</tr>
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={2} />
          <td><button className="hot" onClick={onHire} aria-label={`Hire ${candidate.name} and let ${current.name} go`}>Hire</button></td>
        </tr>
      </tfoot>
    </table>
  );
}
