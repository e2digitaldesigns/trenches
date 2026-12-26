import type { Ask } from '../../game/config/sitDowns';
import type { Read } from '../../game/sitDowns/odds';

export const ASK_LABELS: Record<Ask, string> = {
  peace: 'Ask for peace', cut: 'Ask for a smaller cut', split: 'Ask to split the corners', join: 'Ask for a price to join you',
  price: 'Ask for a better price', time: 'Ask for more time', chance: 'Ask for another chance',
};

/** What your consigliere says before going. */
export const READ_LINES: Record<Read, string> = {
  likely: "They'll take it.", even: 'It could go either way.', unlikely: "I wouldn't.",
};
