import { RATINGS } from '../config/ratings';
import { say } from '../log';
import type { GameState, Prospects } from '../types';

/** Good work makes people better, up to their potential. */
export const grown = (ability: number, { potential }: Prospects, by: number) => Math.max(ability, Math.min(potential, ability + by));

/** You only hear about every few points, so the log doesn't fill up. */
export const worthTelling = (before: number, after: number) => Math.floor(after / RATINGS.tellEvery) > Math.floor(before / RATINGS.tellEvery);

/** Someone did their job well. */
export function improve(s: GameState, person: Prospects & { name: string; skill: number }, by: number) {
  const before = person.skill;
  person.skill = grown(before, person, by);
  if (worthTelling(before, person.skill)) say(s, `${person.name} is getting better at this. Skill ${person.skill} of ${RATINGS.max}.`, 'good');
}
