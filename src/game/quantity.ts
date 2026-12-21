/** Turns any requested amount into a whole number from 0 to max. */
export const clampQty = (n: number, max: number) => Math.max(0, Math.min(Math.floor(n || 0), max));
