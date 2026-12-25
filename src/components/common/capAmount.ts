/** Keeps a typed amount to digits and never above the most allowed, so the box can't show more than you have. */
export function capAmount(typed: string, max: number): string {
  const digits = typed.replace(/[^\d]/g, '');
  if (!digits) return '';
  return String(Math.min(max, Number(digits)));
}
