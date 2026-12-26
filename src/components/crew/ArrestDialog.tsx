import { DIRTY_COP } from '../../game/config/people';
import { caughtChance } from '../../game/court/dirty';
import { arrestJudgePrice, canCallRusk, fixPrice, type ArrestChoice } from '../../game/crew/arrests';
import { bestLawyer, isDirty, lawyerCut, lawyerOdds } from '../../game/crew/lawyer';
import { findRunner } from '../../game/crew/members';
import { money, percent } from '../../game/format';
import { funds } from '../../game/funds';
import type { Arrest } from '../../game/types';
import { useGame } from '../../state/useGame';
import { SendLawyer } from '../court/SendLawyer';
import { Dialog } from '../dialogs/Dialog';
import { ArrestScene } from '../scene/ArrestScene';

interface Props {
  arrest: Arrest;
}

export function ArrestDialog({ arrest }: Props) {
  const { state: s, play } = useGame();
  const { bail, seized, lawyerTried } = arrest;
  const lawyer = bestLawyer(s);
  const crooked = s.lawyers.find(isDirty);
  const judge = arrestJudgePrice(arrest);
  const name = findRunner(s, arrest.runner)?.name ?? 'Your runner';
  const price = fixPrice(s, arrest);
  const choose = (choice: ArrestChoice) => () => play({ type: 'arrest', choice });
  const canSend = !!lawyer && !lawyerTried;
  return (
    <Dialog>
      <ArrestScene />
      <h2>{name} got arrested</h2>
      <p>{lawyerTried && "Your lawyer couldn't get them off. "}{seized > 0 && `The cops took ${money(seized)} of your product. `}You have {money(s.cash)}.</p>
      <div className="choices">
        <SendLawyer odds={lawyerOdds} tried={lawyerTried} hot onSend={id => play({ type: 'arrest', choice: 'lawyer', lawyer: id })} />
        {s.lawyers.filter(isDirty).map(l => (
          <button key={l.id} className="full" disabled={funds(s) < judge} onClick={() => play({ type: 'arrest', choice: 'judge', lawyer: l.id })}>Have {l.name} pay off the judge, {money(judge)}</button>
        ))}
        <button disabled={s.cash < bail} onClick={choose('bail')}>Pay bail, {money(bail)}</button>
        <button disabled={s.cash < price || !canCallRusk(s)} onClick={choose('dirtyCop')}>{canCallRusk(s) ? `Call ${DIRTY_COP}, ${money(price)}` : s.rusk.dead ? `${DIRTY_COP} is dead` : `You don't know ${DIRTY_COP} yet`}</button>
        <button className="full" onClick={choose('leave')}>Leave them there</button>
      </div>
      <p className="hint">
        {seized > 0 ? `A lawyer or Rusk can get your ${money(seized)} of product back` : 'A lawyer or Rusk can make this go away'}{lawyer && canSend && seized > 0 && `, but ${lawyer.name} keeps ${money(lawyerCut(lawyer, seized))} of it`}. {seized > 0 && `Bail only gets ${name} back.`} Rusk never fails and takes a star off you, but he costs more every time, and he's keeping count.{crooked && ` Paying off the judge always works too, but there's a ${percent(caughtChance(crooked))} chance it comes out, and then you're both in trouble.`}
        {' '}If you leave them, they might talk.
      </p>
    </Dialog>
  );
}
