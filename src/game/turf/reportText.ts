import { rangeText, shortMoney } from '../format';
import type { CrewReport, LossReason, SecondOpinion } from '../types';

/** Why you lost, according to somebody who saw it. */
export const WHY: Record<LossReason, string> = {
  surprise: 'They had more people than you thought.',
  bigger: 'They were stronger than the people you sent.',
  help: "You could have taken them alone, but their supplier's people were there.",
  luck: 'You were stronger. You just got unlucky.',
};

/** What your consigliere's own source says about your informant. */
export const opinionText = ({ name, trust }: SecondOpinion) =>
  (trust ? `Knows somebody inside, who says ${name} is being straight with you.` : `Knows somebody inside, who says don't believe ${name}. The boss knows about them.`);

/** Who said it, and how you got it out of them. */
export const speaker = ({ who, from }: Pick<CrewReport, 'who' | 'from'>) => (from === 'runner' ? `${who}, one of their runners` : from === 'rough' ? `${who}, while your people roughed them up` : who);

/** What somebody told you, in a sentence or two. */
export function reportLine(crew: string, report: CrewReport): string {
  const { from, about, strength, income, backup, why, opinion } = report;
  const said = [
    strength && (from === 'loss' ? `${crew} were ${rangeText(strength)} strength in that fight on day ${about}` : `${crew} are ${rangeText(strength)} strength`),
    income && `they make ${rangeText(income, shortMoney)} a week`,
    backup && (from === 'loss' ? `their supplier's people were ${rangeText(backup)} more` : `their supplier could send ${rangeText(backup)} more`),
  ].filter(Boolean);
  const facts = said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said[said.length - 1]}` : said.join('');
  const who = speaker(report);
  return `${who}${who.includes(',') ? ',' : ''} says ${facts}.${why ? ` ${WHY[why]}` : ''}${opinion ? ` ${opinionText(opinion)}` : ''}`;
}
