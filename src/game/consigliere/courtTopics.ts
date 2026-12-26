import { LEGAL } from '../config/legal';
import { defender, defenseOdds } from '../court/courtCase';
import type { GameState, Lawyer, Tip } from '../types';
import type { Answers } from './topics';

/** Who should be fighting the case against you, if anyone is. */
export function aboutCase(s: GameState): Answers | null {
  if (!s.courtCase) return null;
  if (!s.lawyers.length) {
    return {
      good: { text: 'That case won\'t go away by itself, and it brings more heat every few days. Get a lawyer on it, or call in some favors and pay the fine.' },
      bad: { text: 'Forget about that case. It\'s one crooked lawyer\'s word against yours, and it\'ll fall apart.' },
    };
  }
  const now = defender(s)!;
  const byOdds = [...s.lawyers].sort((a, b) => defenseOdds(b) - defenseOdds(a));
  const [best] = byOdds;
  const worst = byOdds[byOdds.length - 1];
  if (best.id === now.id || defenseOdds(best) - defenseOdds(now) < 0.05) return null;
  const put = (l: Lawyer): Tip => ({ text: `Put ${l.name} on your case. ${l.ethics >= LEGAL.cleanFrom ? 'Judges trust that one.' : 'That\'s who I\'d want next to me.'}`, move: { type: 'court', action: 'defend', lawyer: l.id } });
  return { good: put(best), bad: worst.id === now.id ? { text: `${now.name} has your case under control. Don't change a thing.` } : put(worst) };
}
