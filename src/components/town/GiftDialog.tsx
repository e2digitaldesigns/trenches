import { causeByKey } from '../../game/config/causes';
import { donationCost } from '../../game/charity';
import { giftScale } from '../../game/gifts';
import { place } from '../../game/selectors';
import { causeAsk, causeDays } from '../../game/town/causes';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import '../dialogs/AmountDialog.css';
import { GiftAmount } from './GiftAmount';

interface Props {
  cause?: string;
  charity?: boolean;
  onClose: () => void;
}

const stepsLine = (scale: number, one: string, two: string) =>
  scale >= 2 ? two : scale >= 1 ? `${one}${scale > 1 ? `, and a ${Math.round((scale - 1) * 100)}% chance of more` : ''}` : `A ${Math.round(scale * 100)}% chance: ${one.toLowerCase()}`;

/** How much to give, and what it will do. */
export function GiftDialog({ cause: key, charity, onClose }: Props) {
  const { state: s, play } = useGame();
  const cause = key ? causeByKey(key) : undefined;
  if (charity) {
    const asked = donationCost(s);
    return (
      <Dialog onClose={onClose}>
        <h2>{place(s).charity}</h2>
        <GiftAmount asked={asked} max={s.cash + s.bank} onCancel={onClose}
          effect={n => stepsLine(giftScale(n, asked), 'One star comes off', 'Two stars come off')}
          onGive={amount => { play({ type: 'donate', amount }); onClose(); }} />
      </Dialog>
    );
  }
  if (!cause) return null;
  const asked = causeAsk(s, cause.key);
  const effect = (n: number) => {
    if (cause.gift === 'respect') return stepsLine(giftScale(n, asked), 'Respect here goes up one', 'Respect here goes up two');
    const days = causeDays(cause.key, n, asked);
    return days ? `${days} day${days > 1 ? 's' : ''} of it` : 'Too little to make a difference';
  };
  return (
    <Dialog onClose={onClose}>
      <h2>{cause.name}</h2>
      <p>{cause.about}</p>
      <GiftAmount asked={asked} max={s.cash} onCancel={onClose} effect={effect}
        onGive={amount => { play({ type: 'give', cause: cause.key, amount }); onClose(); }} />
    </Dialog>
  );
}
