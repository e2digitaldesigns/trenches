import type { Notice } from '../game/types';
import { read, write } from './storage';

export type AlertType = Notice['type'];
export type AlertSettings = Record<AlertType, boolean>;

/** Every pop-up the player can turn off, in the order they're listed. */
export const ALERTS: readonly { type: AlertType; label: string }[] = [
  { type: 'mugged', label: 'You get mugged' },
  { type: 'found', label: 'You find drugs' },
  { type: 'runnerRobbed', label: 'A runner gets robbed' },
  { type: 'runnerQuit', label: 'A runner quits' },
];

const ALL_ON: AlertSettings = { mugged: true, found: true, runnerRobbed: true, runnerQuit: true };

export const loadAlertSettings = (): AlertSettings => ({ ...ALL_ON, ...(read('alerts') as Partial<AlertSettings> | null) });
export const saveAlertSettings = (settings: AlertSettings) => write('alerts', settings);
