import { restoreRun } from '../game/restoreRun';
import type { Run } from '../game/run';
import { read, write } from './storage';

export const loadSavedRun = (): Run | null => restoreRun(read('run'));
export const saveRun = (run: Run) => write('run', run);
