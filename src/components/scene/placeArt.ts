import type { ComponentType } from 'react';
import type { PlaceId } from '../../game/types';
import { BrooklynBridge } from './landmarks/BrooklynBridge';
import { ConeyIslandRides } from './landmarks/ConeyIslandRides';
import { HarlemBlock } from './landmarks/HarlemBlock';
import { MidtownTowers } from './landmarks/MidtownTowers';
import { ParkTrees } from './landmarks/ParkTrees';
import { Tenements } from './landmarks/Tenements';

interface PlaceArt {
  skyTop: string;
  skyLow: string;
  skylineSeed: number;
  Landmark: ComponentType;
}

export const PLACE_ART: Record<PlaceId, PlaceArt> = {
  bronx: { skyTop: '#3a1550', skyLow: '#e0603f', skylineSeed: 4960, Landmark: Tenements },
  harlem: { skyTop: '#1d1b57', skyLow: '#c8537a', skylineSeed: 5951, Landmark: HarlemBlock },
  park: { skyTop: '#0f3148', skyLow: '#e08a5a', skylineSeed: 3969, Landmark: ParkTrees },
  midtown: { skyTop: '#1b1245', skyLow: '#b5408c', skylineSeed: 6942, Landmark: MidtownTowers },
  brooklyn: { skyTop: '#142a4d', skyLow: '#e27b55', skylineSeed: 7933, Landmark: BrooklynBridge },
  coney: { skyTop: '#2a1150', skyLow: '#ff7a59', skylineSeed: 4960, Landmark: ConeyIslandRides },
};
