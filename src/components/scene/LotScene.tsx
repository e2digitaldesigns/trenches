import type { LotType } from '../../game/types';
import { ApartmentFront } from './lots/ApartmentFront';
import { BuilderYard } from './lots/BuilderYard';
import { Flames } from './lots/Flames';
import { ClubFront } from './lots/ClubFront';
import { LaundromatFront } from './lots/LaundromatFront';

const FRONTS = { laundromat: LaundromatFront, nightclub: ClubFront, apartments: ApartmentFront, builder: BuilderYard };

interface Props {
  type: LotType;
  burning?: boolean;
}

export function LotScene({ type, burning = false }: Props) {
  const Front = FRONTS[type];
  return (
    <svg viewBox="0 0 440 190" aria-hidden="true">
      <rect width="440" height="190" fill="#2a1550" />
      <path d="M0 168V70h50V40h60v50h44v78zM300 168V84h52V50h46v26h42v92z" fill="#3b1d5c" />
      <Front />
      {burning && <Flames />}
      <rect y="168" width="440" height="22" fill="#1c0c1a" />
    </svg>
  );
}
