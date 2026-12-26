import { isEndless } from './selectors';
import type { GameState, Ledger, LedgerLine } from './types';

/** Days of history to keep. */
const KEPT = 7;

/** What each line in the books is called, in the order they're shown. */
export const LEDGER_LINES: readonly { id: LedgerLine; label: string }[] = [
  { id: 'sales', label: 'Your own sales, minus what the product cost' },
  { id: 'crew', label: 'Crew sales, minus what the product cost' },
  { id: 'route', label: 'Your old route' },
  { id: 'dealers', label: 'Other dealers, minus what the product cost' },
  { id: 'rent', label: 'Rent' },
  { id: 'stocks', label: 'Stocks' },
  { id: 'media', label: 'The newspaper' },
  { id: 'loot', label: 'Cash off the cops' },
  { id: 'commission', label: "The crew's percentage" },
  { id: 'wages', label: 'Wages for muscle, drivers and lawyers' },
  { id: 'lieutenant', label: "Your lieutenant's cut" },
  { id: 'consigliere', label: "Your consigliere's cut" },
  { id: 'muscle', label: "Your muscle's cut" },
  { id: 'interest', label: 'Interest on what you owe Stu' },
  { id: 'stolen', label: 'Lost or stolen' },
  { id: 'law', label: 'Cops, bribes, bail and lawyers' },
  { id: 'suppliers', label: 'Supplier fees' },
  { id: 'turf', label: 'Rival crews: their cut, peace, buy-ins and information' },
  { id: 'cleaning', label: 'Cost of cleaning money' },
  { id: 'taxes', label: 'Taxes and audits' },
  { id: 'fines', label: 'Fines' },
  { id: 'buildings', label: 'Buildings and repairs' },
  { id: 'gear', label: 'Coats, guns, stash space and safe houses' },
  { id: 'health', label: 'Hospital and doctors' },
  { id: 'donations', label: 'Donations' },
];

/** What counts as bringing money in, for anyone paid a share of it. */
const EARNINGS: readonly LedgerLine[] = ['sales', 'crew', 'commission', 'route', 'dealers', 'rent', 'stocks'];

/** Writes down money made (above zero) or spent (below zero). Moving your own money around doesn't count. */
export function book(s: GameState, line: LedgerLine, amount: number) {
  if (isEndless(s) && amount) s.books.today[line] = (s.books.today[line] ?? 0) + amount;
}

export const earned = (ledger: Ledger) => EARNINGS.reduce((sum, line) => sum + (ledger[line] ?? 0), 0);
export const net = (ledger: Ledger) => Object.values(ledger).reduce((sum, amount) => sum + amount, 0);

export function addUp(ledgers: readonly Ledger[]): Ledger {
  const total: Ledger = {};
  for (const ledger of ledgers) for (const { id } of LEDGER_LINES) if (ledger[id]) total[id] = (total[id] ?? 0) + ledger[id];
  return total;
}

export function closeBooks(s: GameState) {
  s.books = { today: {}, days: [s.books.today, ...s.books.days].slice(0, KEPT) };
}
