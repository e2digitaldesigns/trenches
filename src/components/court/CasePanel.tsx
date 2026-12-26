import { COURT } from '../../game/config/court';
import { canSettle, caseJudgePrice, defender, defenseOdds } from '../../game/court/courtCase';
import { caughtChance } from '../../game/court/dirty';
import { isDirty } from '../../game/crew/lawyer';
import { money, percent } from '../../game/format';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { FineBox } from './FineBox';

interface Props {
  onOpen: OpenDialog;
}

const LAWYER_TAB = 3;
const inDays = (n: number) => (n <= 1 ? 'tomorrow' : `in ${n} days`);

/** The case against you, and every way out of it. */
export function CasePanel({ onOpen }: Props) {
  const { state: s, play } = useGame();
  const { courtCase: c, lawyers } = s;
  if (!c) return null;
  const lawyer = defender(s);
  return (
    <div className="action-item">
      <p><b>There's a case against you.</b> It puts another star on you {inDays(c.nextStar - s.day)}, and every {COURT.heatEvery} days until it's settled.</p>
      {lawyer
        ? (
          <>
            <p>{lawyer.name} is in court {inDays(c.nextTry - s.day)}, with a {Math.round(defenseOdds(lawyer) * 100)}% chance of beating it. {c.losses ? `You've lost ${c.losses} of ${COURT.strikes} rounds.` : `Lose ${COURT.strikes} rounds and you're convicted.`}</p>
            {lawyers.length > 1 && (
              <div className="button-row">
                {lawyers.filter(l => l !== lawyer).map(l => <button key={l.id} onClick={() => play({ type: 'court', action: 'defend', lawyer: l.id })}>Put {l.name} on it, {Math.round(defenseOdds(l) * 100)}%</button>)}
              </div>
            )}
            {lawyers.filter(isDirty).map(l => (
              <div key={l.id}>
                <button onClick={() => play({ type: 'court', action: 'judge', lawyer: l.id })}>Have {l.name} pay off the judge, {money(caseJudgePrice(s))}</button>
                <p className="hint">That ends it today. There's a {percent(caughtChance(l))} chance it comes out, and then {l.name} is in jail and knows a lot about you.</p>
              </div>
            ))}
          </>
        )
        : (
          <>
            <p>Nobody is fighting it.</p>
            <button className="hot" onClick={() => onOpen({ type: 'hire', tab: LAWYER_TAB })}>Look for a lawyer</button>
          </>
        )}
      {canSettle(s) && <FineBox />}
    </div>
  );
}
