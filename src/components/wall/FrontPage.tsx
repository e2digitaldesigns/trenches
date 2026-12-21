import { PAPER } from '../../game/config/wall';

interface Props {
  headline: string;
  day: number;
}

export function FrontPage({ headline, day }: Props) {
  return (
    <div className="front-page">
      <p className="masthead">{PAPER.name}</p>
      <p className="dateline">New York, day {day}. Late edition.</p>
      <p className="headline">{headline}</p>
    </div>
  );
}
