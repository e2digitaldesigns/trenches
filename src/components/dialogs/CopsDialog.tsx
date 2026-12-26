import { COP } from '../../game/config/people';
import { money } from '../../game/format';
import { bribeQuote, caseOdds, talkOdds } from '../../game/police';
import { isEndless } from '../../game/selectors';
import type { CopEncounter } from '../../game/types';
import { useGame } from '../../state/useGame';
import { HealthBar } from '../common/HealthBar';
import { WantedStars } from '../common/WantedStars';
import { SendLawyer } from '../court/SendLawyer';
import { ChaseScene } from '../scene/ChaseScene';
import { Dialog } from './Dialog';

interface Props {
  encounter: CopEncounter;
}

export function CopsDialog({ encounter }: Props) {
  const { state: s, play } = useGame();
  const { deputies, note } = encounter;
  const { cost, refuse, blocked } = bribeQuote(s, encounter);
  const crew = deputies ? ` and ${deputies} ${deputies > 1 ? 'deputies' : 'deputy'}` : '';
  const bribeNote = {
    '': `There's a ${Math.round(refuse * 100)}% chance he turns a bribe down.`,
    fired: "You shot at them, so it's too late for a bribe.",
    refused: 'He already turned your money down.',
    broke: `A bribe would cost ${money(cost)}. You have ${money(s.cash)}.`,
  }[blocked];

  return (
    <Dialog>
      <ChaseScene deputies={deputies} />
      <h2>{COP}{crew}</h2>
      <p>{note || (deputies ? "They're chasing you!" : "He's chasing you!")}</p>
      <div className="heat">Wanted <WantedStars count={s.stars} /></div>
      <HealthBar health={s.health} />
      <div className="choices">
        {isEndless(s) && (
          <button className="hot" disabled={encounter.fired || encounter.talked} onClick={() => play({ type: 'cops', choice: 'talk' })}>
            {encounter.talked ? 'He stopped listening' : `Talk your way out, ${Math.round(talkOdds(s) * 100)}%`}
          </button>
        )}
        <button className={isEndless(s) ? undefined : 'hot'} onClick={() => play({ type: 'cops', choice: 'run' })}>Run</button>
        <button disabled={!s.guns} onClick={() => play({ type: 'cops', choice: 'shoot' })}>{s.guns ? 'Shoot' : 'No gun'}</button>
        <button disabled={!!blocked} onClick={() => play({ type: 'cops', choice: 'bribe' })}>{blocked ? 'Bribe' : `Bribe ${money(cost)}`}</button>
        <button onClick={() => play({ type: 'cops', choice: 'surrender' })}>Give up</button>
        {isEndless(s) && s.lawyers.length > 0 && (
          <SendLawyer verb="Go quietly and call" odds={l => caseOdds(s, l)} disabled={encounter.fired} onSend={id => play({ type: 'cops', choice: 'lawyer', lawyer: id })} />
        )}
      </div>
      <p className="hint">
        {isEndless(s) && 'Talking works better where people respect you. Fail and he writes you up for a star. Running costs a star even if you get away. '}{bribeNote} Giving up costs you everything in your coat and a quarter of your cash.{isEndless(s) && s.lawyers.length > 0 && ` A good lawyer beats small cases easily. Win and you keep your coat, minus a cut. Lose and it's the same as giving up.`}{s.guns > 0 && ' Shooting makes you even more wanted.'}
      </p>
    </Dialog>
  );
}
