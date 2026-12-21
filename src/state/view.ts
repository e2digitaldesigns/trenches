import { read, write } from './storage';

const VIEWS = ['office', 'street', 'wall'] as const;
/** Where the player is looking from. Only matters once they have an office. */
export type View = (typeof VIEWS)[number];

export const loadView = (): View => VIEWS.find(view => view === read('view')) ?? 'office';
export const saveView = (view: View) => write('view', view);
