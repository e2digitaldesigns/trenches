import { companyById } from '../../game/config/wall';
import type { StockId } from '../../game/types';
import { useGame } from '../../state/useGame';
import '../panels/PriceReason.css';

interface Props {
  id: StockId;
  paper: string;
}

/** Why this one is moving, if there's a reason. */
export function StockNews({ id, paper }: Props) {
  const { state: { wall: { story, news } } } = useGame();
  const line = (up: boolean, text: string) => <p className={`price-reason ${up ? 'low' : 'high'}`}><b>{up ? 'Up.' : 'Down.'}</b> {text}</p>;
  if (story?.stock === id) return line(story.effect > 0, `${paper}: "${companyById(id)[story.kind]}"`);
  const { rival } = companyById(id);
  if (story?.stock === rival) return line(story.rivalEffect > 0, `People are ${story.rivalEffect > 0 ? 'leaving' : 'switching to'} ${companyById(rival).name} after what they read.`);
  const own = news.find(n => n.stock === id);
  if (own) return line(own.up, own.text);
  const theirs = news.find(n => n.stock === rival);
  return theirs ? line(!theirs.up, `${companyById(rival).name} is having a ${theirs.up ? 'good' : 'bad'} week.`) : null;
}
