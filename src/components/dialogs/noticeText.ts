import { COP } from '../../game/config/people';
import { companyById } from '../../game/config/wall';
import { RIVAL } from '../../game/config/trouble';
import { ESTATE, lotById } from '../../game/config/estate';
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
    case 'newCrewRules': return {
      title: 'The crew works differently now', button: 'Got it',
      line: `Runners sell your product now, and keep a percentage. The money they were holding is back in your cash. Put product in your stash, then hire a driver to bring it to them. There are two looking for work under Hire.`,
    };
    case 'stockTip': {
      const { tip, paper } = s.wall;
      return {
        title: 'Somebody talked', button: 'Good to know',
        line: tip
          ? `A regular at one of your clubs had one too many. "${tip.text}" Nobody else will know until day ${tip.breaks}. Trade on it, and the SEC may wonder how you knew.${paper ? ' Or print it first, and people will trust your paper more.' : ''}`
          : `Somebody said too much about ${companyById(notice.stock).name}, but it's already out.`,
      };
    }
    case 'rivalBought': {
      const lot = lotById(notice.lot);
      return {
        title: `${RIVAL.short} bought ${lot?.name}`, button: 'Got it',
        line: `${RIVAL.name} is a developer who likes the same blocks you do. You can buy ${lot?.name} from him for more than it's worth, or send your muscle to lean on him. Pick it on the map.`,
      };
    }
    case 'booksClean': return {
      title: `${notice.name}'s books are clean`, button: 'Got it',
      line: `You went over every page and nothing is missing, so any short days were just slow ones. It took the whole day, and ${notice.name} didn't like being checked. A bigger percentage would smooth things over.`,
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
    case 'raid': return { title: 'Somebody talked', button: 'Got it', line: s.town.setUp && !s.town.setUp.suspect && !s.town.setUp.lead ? `${notice.line} You can find out who under "Somebody set you up" on the street.` : notice.line };
    case 'wrongPerson': return { title: 'You got the wrong person', button: 'Got it', line: notice.line };
    case 'copStop': return { title: `${COP} stopped you`, button: 'Keep moving', line: `He went through your coat and found nothing, so he let you go. No star, no arrest. Carrying product is what gets you chased.` };
    case 'turfHit': return { title: 'Another crew hit you', button: 'Got it', line: notice.line };
    case 'turfHelp': return { title: 'They called for help', button: 'Got it', line: notice.line };
    case 'joinRefused': return { title: 'He said no', button: 'Got it', line: notice.line };
    case 'crewTalk':
    case 'informantTalk': return { title: 'Somebody talked', button: 'Got it', line: notice.line };
    case 'crewArrest': return { title: 'One of your crews got picked up', button: 'Got it', line: notice.line };
    case 'pulledOver': return { title: 'The cops stopped your driver', button: 'Got it', line: `${notice.line} Smart drivers get pulled over less, and calm ones talk their way out.` };
    case 'informant':
    case 'sitDown':
    case 'court': return { title: notice.title, button: 'Got it', line: notice.line };
    case 'freed': return { title: "They're out", button: 'Good', line: notice.line };
    case 'runnerQuit': return {
      title: `${notice.name} quit`, button: 'Got it',
      line: `${notice.name} went to work for somebody else${notice.taken ? ` and took ${notice.taken} with them` : ''}.`,
    };
  }
}
