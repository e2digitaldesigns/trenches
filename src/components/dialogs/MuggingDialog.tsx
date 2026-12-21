import { guardsOf, muscleCut } from '../../game/crew/muscle';
import { listNames, money } from '../../game/format';
import { fightOdds } from '../../game/payback';
import type { Mugging } from '../../game/types';
import { useGame } from '../../state/useGame';
import { HealthBar } from '../common/HealthBar';
import { MuggedScene } from '../scene/MuggedScene';
import { Dialog } from './Dialog';

interface Props {
  mugging: Mugging;
}

export function MuggingDialog({ mugging }: Props) {
  const { state: s, play } = useGame();
  const team = guardsOf(s, 'you');
  const guards = team.map(g => g.name);
  const cut = muscleCut(team, mugging.demand);
  return (
    <Dialog>
      <MuggedScene escaping={false} />
      <h2>You're getting mugged</h2>
      <p>Somebody steps out on the platform and wants {money(mugging.demand)} of your {money(s.cash)}.{guards.length > 0 && ` ${listNames(guards)} ${guards.length > 1 ? 'are' : 'is'} right behind you.`}</p>
      <HealthBar health={s.health} />
      <div className="dialog-buttons">
        <button className="hot" onClick={() => play({ type: 'mugging', choice: 'fight' })}>Fight back, {Math.round(fightOdds(s) * 100)}%</button>
        <button onClick={() => play({ type: 'mugging', choice: 'handOver' })}>Hand it over</button>
      </div>
      <p className="hint">
        {cut ? `Win and you keep it, minus ${money(cut)} for your muscle, and earn respect.` : 'Win and you keep it all and earn respect.'} Lose and you get hurt, and they take it anyway. {s.guns ? 'Your guns help, but the cops might notice.' : `A gun${team.length ? '' : ' or a guard'} would help your odds.`}{' '}
        If you hand it over, you can still go after them.
      </p>
    </Dialog>
  );
}
