import { RULES } from '../../game/config/rules';
import { irsMood } from '../../game/estate/irs';
import { isBoss } from '../../game/estate/properties';
import { money, shortMoney } from '../../game/format';
import { isEndless, room } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { WantedStars } from '../common/WantedStars';
import { debtNote } from './debtNote';
import { Stat } from './Stat';
import './StatsBar.css';

export function StatsBar() {
  const { state: s } = useGame();
  const boss = isBoss(s);
  const used = s.space - room(s);
  const gunNote = s.guns ? `${s.guns} gun${s.guns > 1 ? 's use' : ' uses'} ${s.guns * RULES.gunSpace}` : '';
  return (
    <section className={`stats${isEndless(s) ? ' with-respect' : ''}${boss ? ' with-irs' : ''}`} aria-label="Your numbers">
      <Stat label="Day" value={isEndless(s) ? s.day : `${s.day} of ${s.days}`} />
      <Stat label={boss ? 'Dirty cash' : 'Cash'} value={shortMoney(s.cash)} title={money(s.cash)} />
      <Stat label={boss ? 'Clean money' : 'Bank'} value={shortMoney(s.bank)} title={money(s.bank)} />
      <Stat label="Debt" value={shortMoney(s.debt)} title={money(s.debt)} note={debtNote(s)} className="debt" />
      <Stat label="Coat" value={`${used} of ${s.space}`} bar={(used / s.space) * 100} note={gunNote} />
      <Stat label="Health" value={s.health} bar={s.health} />
      {boss && <Stat label="IRS" value={irsMood(s.irs.heat)} bar={s.irs.heat} title={`${Math.round(s.irs.heat)} of 100`} />}
      {isEndless(s) && <div className="respect"><span>Respect</span><Rating value={s.respect} /></div>}
      <div className="wanted"><span>Wanted</span><WantedStars count={s.stars} /></div>
    </section>
  );
}
