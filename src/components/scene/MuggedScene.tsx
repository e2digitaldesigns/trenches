import { EncounterStage } from './EncounterStage';
import { Mugger } from './Mugger';
import { Stickup } from './Stickup';

const lights = (
  <>
    <rect y="40" width="440" height="60" fill="#5a4a63" opacity=".5" />
    <path d="M0 40h440M0 60h440M0 80h440M0 100h440" stroke="#2c2038" strokeWidth="2" />
    <rect x="150" y="54" width="118" height="30" rx="3" fill="#15101c" />
    <circle cx="170" cy="69" r="9" fill="#c73a2b" />
    <path d="M188 69h64" stroke="#fbeedb" strokeWidth="5" />
  </>
);

interface Props {
  /** False while they're still facing you down. */
  escaping?: boolean;
}

export function MuggedScene({ escaping = true }: Props) {
  return (
    <EncounterStage background="#3a2f4a" heroX={90} lights={lights}>
      {escaping ? <Mugger x={330} /> : <Stickup x={270} />}
    </EncounterStage>
  );
}
