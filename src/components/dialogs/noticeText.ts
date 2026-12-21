import { ESTATE } from '../../game/config/estate';
import { goodById } from '../../game/config/goods';
import { supplierOf } from '../../game/config/suppliers';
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
    case 'bankTip': return {
      title: 'A tip from the bank', button: 'Good to know',
      line: `A teller you know leans in. Soon they'll start asking where cash comes from. Up to ${money(ESTATE.cleanAtStart)} that's already in your account when that happens will count as clean. The rest gets handed back.`,
    };
    case 'supplierCall': {
      const { contact, about, unit } = supplierOf(notice.good);
      return {
        title: `${contact} wants to meet`, button: 'Interesting',
        line: `You've moved ${s.record.sold[notice.good]} ${unit}, and people noticed. ${about} Commit to a monthly order and you can buy at the source. You'll find ${contact} under Suppliers.`,
      };
    }
    case 'supplierHit': return { title: `${supplierOf(notice.good).name} came for you`, button: 'Got it', line: notice.line };
    case 'booksClean': return {
      title: `${notice.name}'s books are clean`, button: 'Got it',
      line: `You went over every page and nothing is missing, so any short days were just slow ones. It took the whole day, and ${notice.name} didn't like being checked. A raise would smooth things over.`,
    };
    case 'found': {
      const { name, min, max } = goodById(notice.good);
      return {
        title: `You found ${notice.count} ${name.toLowerCase()}`, button: 'Nice',
        line: `Somebody ditched a bag on the train. It's in your coat now. It usually goes for ${money(min)} to ${money(max)} each.`,
      };
    }
    case 'protected': return { title: 'Your muscle earned their pay', button: 'Nice', line: notice.line };
    case 'payback': return { title: notice.won ? 'The street got the message' : 'That went badly', button: 'Got it', line: notice.line };
    case 'freed': return { title: "They're out", button: 'Good', line: notice.line };
    case 'runnerQuit': return {
      title: `${notice.name} quit`, button: 'Got it',
      line: `${notice.name} went to work for somebody else${notice.taken ? ` and took ${money(notice.taken)} of your money` : ''}.`,
    };
  }
}
