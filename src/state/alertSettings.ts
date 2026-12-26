import type { Notice } from '../game/types';
import { read, write } from './storage';

/** Things that only come once, or that you asked for, can't be turned off. */
const ALWAYS = ['bankTip', 'booksClean', 'court', 'crewTalk', 'informant', 'joinRefused', 'newCrewRules', 'sitDown', 'supplierCall', 'wrongPerson'] as const;
export type AlertType = Exclude<Notice['type'], (typeof ALWAYS)[number]>;
export const canTurnOff = (type: Notice['type']): type is AlertType => !ALWAYS.some(t => t === type);
export type AlertSettings = Record<AlertType, boolean>;

/** Every pop-up the player can turn off, in the order they're listed. */
export const ALERTS: readonly { type: AlertType; label: string }[] = [
  { type: 'mugged', label: 'You get mugged in a 30 or 90-day game' },
  { type: 'found', label: 'You find drugs in a 30 or 90-day game' },
  { type: 'protected', label: 'Your muscle stops a robbery' },
  { type: 'payback', label: 'How a fight or payback turned out' },
  { type: 'freed', label: 'A runner gets out of jail' },
  { type: 'stockTip', label: 'You hear a stock tip' },
  { type: 'rivalBought', label: 'Voss buys a building' },
  { type: 'supplierHit', label: 'A supplier comes after you' },
  { type: 'runnerQuit', label: 'A runner quits' },
  { type: 'raid', label: 'The cops raid your stash' },
  { type: 'copStop', label: 'A cop stops you with an empty coat' },
  { type: 'turfHit', label: 'Another crew hits you, a runner or your stash' },
  { type: 'turfHelp', label: 'A crew at war with you calls for help' },
  { type: 'informantTalk', label: 'A runner you protect tells you about their crew' },
  { type: 'pulledOver', label: 'The cops take a load off one of your drivers' },
  { type: 'crewArrest', label: 'A crew that works for you gets arrested' },
];

const ALL_ON: AlertSettings = { mugged: true, found: true, payback: true, protected: true, freed: true, runnerQuit: true, supplierHit: true, rivalBought: true, stockTip: true, turfHit: true, turfHelp: true, informantTalk: true, crewArrest: true, pulledOver: true, copStop: true, raid: true };

export const loadAlertSettings = (): AlertSettings => ({ ...ALL_ON, ...(read('alerts') as Partial<AlertSettings> | null) });
export const saveAlertSettings = (settings: AlertSettings) => write('alerts', settings);
