import { CONSIGLIERE as C } from '../config/consigliere';
import { points } from '../crew/ratings';
import { chance } from '../rng';
import { consigliereAtHome } from '../sitDowns/trip';
import type { Consigliere, GameState } from '../types';
import { TOPICS } from './topics';

export const rightOdds = ({ skill }: Consigliere) => C.rightBase + points(skill) * C.rightPerSkill;

/** The most advice they give in a day. */
export const adviceADay = ({ skill }: Consigliere) => Math.ceil(points(skill));

/**
 * Fills in the day's advice, one piece per point of skill, most pressing first.
 * They always have a good answer in mind, but every so often they give you a bad one, and nothing gives it away.
 */
export function advise(s: GameState, inOffice = false) {
  s.tips = [];
  const adviser = consigliereAtHome(s);
  if (!adviser || s.over) return;
  for (const topic of TOPICS) {
    if (s.tips.length >= adviceADay(adviser)) return;
    if (inOffice && topic.streetOnly) continue;
    const answers = topic.think(s);
    if (answers) s.tips.push(chance(s, rightOdds(adviser)) ? answers.good : answers.bad);
  }
}
