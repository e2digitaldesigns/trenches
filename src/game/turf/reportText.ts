import { rangeText, shortMoney } from '../format';
import type { CrewReport, LossReason } from '../types';

/** Why you lost, according to somebody who saw it. */
export const WHY: Record<LossReason, string> = {
  surprise: 'They had more people than you thought.',
  bigger: 'They were stronger than the people you sent.',
  help: "You could have taken them alone, but their supplier's people were there.",
  luck: 'You were stronger. You just got unlucky.',
};

/** What somebody told you, in a sentence or two. */
export function reportLine(crew: string, { who, from, about, strength, income, backup, why }: CrewReport): string {
  const said = [
    strength && (from === 'loss' ? `${crew} were ${rangeText(strength)} strength in that fight on day ${about}` : `${crew} are ${rangeText(strength)} strength`),
    income && `they make ${rangeText(income, shortMoney)} a week`,
    backup && (from === 'loss' ? `their supplier's people were ${rangeText(backup)} more` : `their supplier could send ${rangeText(backup)} more`),
  ].filter(Boolean);
  const facts = said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said[said.length - 1]}` : said.join('');
  return `${who} says ${facts}.${why ? ` ${WHY[why]}` : ''}`;
}
