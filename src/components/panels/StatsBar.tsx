import { placeById } from '../../game/config/places';
import { RULES } from '../../game/config/rules';
import { localRespect } from '../../game/respect';
import { irsMood } from '../../game/estate/irs';
import { isBoss } from '../../game/estate/properties';
import { money, shortMoney } from '../../game/format';
import { isEndless, maxHealth, room } from '../../game/selectors';
import { secMood } from '../../game/wall/sec';
import { onWall, stocksValue } from '../../game/wall/stocks';
import { useGame } from '../../state/useGame';
import type { View } from '../../state/view';
import { WantedStars } from '../common/WantedStars';
import { debtNote } from './debtNote';
import { Stat } from './Stat';
import './StatsBar.css';

interface Props {
  place: View;
}

export function StatsBar({ place }: Props) {
  const { state: s } = useGame();
  const boss = isBoss(s);
  // Your coat and your health only matter out on the street, so Wall Street gets their spots indoors.
  const trading = onWall(s) && place !== 'street';
  const used = s.space - room(s);
  const gunNote = s.guns ? `${s.guns} gun${s.guns > 1 ? 's use' : ' uses'} ${s.guns * RULES.gunSpace}` : '';
  return (
    <section className={`stats${isEndless(s) ? ' with-respect' : ''}${boss ? ' with-irs' : ''}`} aria-label="Your numbers">
      <Stat label="Day" value={isEndless(s) ? s.day : `${s.day} of ${s.days}`} />
      <Stat label={boss ? 'Dirty cash' : 'Cash'} value={shortMoney(s.cash)} title={money(s.cash)} />
      <Stat label={boss ? 'Clean money' : 'Bank'} value={shortMoney(s.bank)} title={money(s.bank)} />
      {trading && <Stat label="Stocks" value={shortMoney(stocksValue(s))} title={money(stocksValue(s))} />}
      <Stat label="Debt" value={shortMoney(s.debt)} title={money(s.debt)} note={debtNote(s)} className="debt" />
      {!trading && <Stat label="Coat" value={`${used} of ${s.space}`} bar={(used / s.space) * 100} note={gunNote} />}
      {!trading && <Stat label="Health" value={maxHealth(s) > 100 ? `${s.health} of ${maxHealth(s)}` : s.health} bar={(s.health / maxHealth(s)) * 100} />}
      {boss && <Stat label="IRS" value={irsMood(s.irs.heat)} bar={s.irs.heat} title={`${Math.round(s.irs.heat)} of 100`} />}
      {trading && <Stat label="SEC" value={secMood(s.wall.sec.heat)} bar={s.wall.sec.heat} title={`${Math.round(s.wall.sec.heat)} of 100`} />}
      {isEndless(s) && <Stat label="Respect" value={`${s.respect} of 10`} bar={s.respect * 10} note={`${placeById(s.at).name}: ${localRespect(s)}`} title="The average of every borough" />}
      <div className="wanted"><span>Wanted</span><WantedStars count={s.stars} /></div>
    </section>
  );
}
