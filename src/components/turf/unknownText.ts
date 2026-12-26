import type { Turf } from '../../game/types';

/** What to say when you don't know enough to put a number on a crew. */
export const unknownText = ({ above }: Turf) => (above === undefined ? "You don't have enough information on how strong they are." : `Stronger than ${above}. That's all you know.`);
