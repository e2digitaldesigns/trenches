export const money = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });

/** Shortens amounts of $10 million or more, such as $12.35M. */
export const shortMoney = (n: number) => (Math.abs(n) < 1e7 ? money(n) : `${n < 0 ? '-' : ''}$${compact.format(Math.abs(n))}`);

/** "Tank", "Tank and Duke", or "Tank, Duke and Bear". */
export const listNames = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** 0.125 as "12.5%". */
export const percent = (share: number) => `${Math.round(share * 1000) / 10}%`;

/** $84.25, for share prices. */
export const moneyCents = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** "20 to 90", or just "45" when both ends come out the same. */
export function rangeText([low, high]: readonly [number, number], show: (n: number) => string = String): string {
  const [a, b] = [show(low), show(high)];
  return a === b ? a : `${a} to ${b}`;
}

/** 0.257 as "26%". */
export const wholePercent = (share: number) => `${Math.round(share * 100)}%`;
