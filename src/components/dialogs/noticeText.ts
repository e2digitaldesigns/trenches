import { goodById } from '../../game/config/goods';
import { money } from '../../game/format';
import type { GameState, Notice } from '../../game/types';

interface NoticeText {
  title: string;
  line: string;
  button: string;
}

export function noticeText(s: GameState, notice: Notice): NoticeText {
  switch (notice.type) {
    case 'mugged': return {
      title: 'You got mugged', button: 'Keep moving',
      line: `Somebody jumped you on the platform and took ${money(notice.lost)}. You have ${money(s.cash)} left on you. Muggers can't touch money in the bank.`,
    };
    case 'found': {
      const { name, min, max } = goodById(notice.good);
      return {
        title: `You found ${notice.count} ${name.toLowerCase()}`, button: 'Nice',
        line: `Somebody ditched a bag on the train. It's in your coat now. It usually goes for ${money(min)} to ${money(max)} each.`,
      };
    }
    case 'runnerRobbed': return {
      title: `${notice.name} got robbed`, button: 'Got it',
      line: `${notice.name} says somebody took ${money(notice.lost)} of your money. They're still on the corner with what's left.`,
    };
    case 'runnerQuit': return {
      title: `${notice.name} quit`, button: 'Got it',
      line: `${notice.name} went to work for somebody else${notice.taken ? ` and took ${money(notice.taken)} of your money` : ''}.`,
    };
  }
}
