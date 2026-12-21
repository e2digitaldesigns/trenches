import { RULES } from '../../game/config/rules';
import './WantedStars.css';

interface Props {
  count: number;
}

export function WantedStars({ count }: Props) {
  return (
    <span className="stars" role="img" aria-label={`${count} of ${RULES.maxStars} stars`}>
      {Array.from({ length: RULES.maxStars }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={i < count ? 'on' : undefined}>
          <path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6l-6.4 3.7 1.6-7.1L1.8 9.4 9 8.6z" />
        </svg>
      ))}
    </span>
  );
}
