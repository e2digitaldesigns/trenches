/** A share of what someone has, which gets smaller the richer they are past a point. */
export const shrinkingShare = (funds: number, { share, from, shrink }: { share: number; from: number; shrink: number }) =>
  share * Math.min(1, (Math.max(1, funds) / from) ** -shrink);

/** Keeps the first few digits, because nobody asks for $18,437. */
export function roundTo(price: number, digits: number): number {
  if (price < 1) return 0;
  const step = 10 ** Math.max(0, Math.floor(Math.log10(price)) + 1 - digits);
  return Math.round(price / step) * step;
}
