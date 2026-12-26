import { CONSIGLIERE as C } from '../config/consigliere';
import { points } from '../crew/ratings';
import { chance } from '../rng';
import { consigliereAtHome } from '../sitDowns/trip';
import type { Consigliere, GameState } from '../types';
import { TOPICS, type Topic } from './topics';

export const rightOdds = ({ skill }: Consigliere) => C.rightBase + points(skill) * C.rightPerSkill;

/** The most advice they give in a day. */
export const adviceADay = ({ skill }: Consigliere) => Math.ceil(points(skill));

/**
 * Fills in the day's advice, one piece per point of skill, most pressing first.
 * A subject rests for a few days after it comes up, so the same ones don't win every morning. Urgent ones never rest.
 * They always have a good answer in mind, but every so often they give you a bad one, and nothing gives it away.
 */
export function advise(s: GameState, inOffice = false) {
  s.tips = [];
  const adviser = consigliereAtHome(s);
  if (!adviser || s.over) return;
  const raised = { ...s.raised };
  const lastOn = ({ id }: Topic) => raised[id] ?? -Infinity;
  const bringUp = (topics: readonly Topic[], most: number) => {
    for (const topic of topics) {
      if (s.tips.length >= most) return;
      const answers = topic.think(s);
      if (!answers) continue;
      s.tips.push(chance(s, rightOdds(adviser)) ? answers.good : answers.bad);
      raised[topic.id] = s.day;
    }
  };
  const today = TOPICS.filter(topic => !(inOffice && topic.streetOnly));
  const resting = today.filter(topic => !topic.urgent && s.day - lastOn(topic) <= C.restDays);
  bringUp(today.filter(topic => !resting.includes(topic)), adviceADay(adviser));
  bringUp(resting.filter(topic => topic.prices), adviceADay(adviser));
  // Better to repeat the oldest things than go quiet, and the more they know, the less quiet they get.
  const older = resting.filter(topic => !topic.prices).sort((a, b) => lastOn(a) - lastOn(b));
  bringUp(older, Math.max(1, adviceADay(adviser) - C.quietDay));
  s.raised = raised;
}
