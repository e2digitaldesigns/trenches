import { DIRTY_COP } from '../../game/config/people';
import { canCallRusk, fixPrice, type ArrestChoice } from '../../game/crew/arrests';
import { lawyerCut, lawyerOdds } from '../../game/crew/lawyer';
import { findRunner } from '../../game/crew/members';
import { money } from '../../game/format';
import type { Arrest } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { ArrestScene } from '../scene/ArrestScene';

interface Props {
  arrest: Arrest;
}

export function ArrestDialog({ arrest }: Props) {
  const { state: s, play } = useGame();
  const { bail, seized, lawyerTried } = arrest;
  const { lawyer } = s;
  const name = findRunner(s, arrest.runner)?.name ?? 'Your runner';
  const price = fixPrice(s, arrest);
  const choose = (choice: ArrestChoice) => () => play({ type: 'arrest', choice });
  const canSend = lawyer !== null && !lawyerTried;
  return (
    <Dialog>
      <ArrestScene />
      <h2>{name} got arrested</h2>
      <p>{lawyer && lawyerTried ? `${lawyer.name} couldn't get them off. ` : ''}{seized > 0 && `The cops took ${money(seized)} of your product. `}You have {money(s.cash)}.</p>
      <div className="choices">
        <button className={canSend ? 'hot' : undefined} disabled={!canSend} onClick={choose('lawyer')}>
          {!lawyer ? 'No lawyer to send' : lawyerTried ? 'Lawyer already tried' : `Send ${lawyer.name}, ${Math.round(lawyerOdds(lawyer) * 100)}%`}
        </button>
        <button disabled={s.cash < bail} onClick={choose('bail')}>Pay bail, {money(bail)}</button>
        <button disabled={s.cash < price || !canCallRusk(s)} onClick={choose('dirtyCop')}>{canCallRusk(s) ? `Call ${DIRTY_COP}, ${money(price)}` : `You don't know ${DIRTY_COP} yet`}</button>
        <button onClick={choose('leave')}>Leave them there</button>
      </div>
      <p className="hint">
        {seized > 0 ? `A lawyer or Rusk can get your ${money(seized)} of product back` : 'A lawyer or Rusk can make this go away'}{lawyer && canSend && seized > 0 && `, but ${lawyer.name} keeps ${money(lawyerCut(lawyer, seized))} of it`}. {seized > 0 && `Bail only gets ${name} back.`} Rusk never fails and takes a star off you, but he costs more every time, and he's keeping count.
        {' '}If you leave them, they might talk.
      </p>
    </Dialog>
  );
}
