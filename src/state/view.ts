import { read, write } from './storage';

/** Where the player is looking from. Only matters once they have an office. */
export type View = 'office' | 'street';

export const loadView = (): View => (read('view') === 'street' ? 'street' : 'office');
export const saveView = (view: View) => write('view', view);
