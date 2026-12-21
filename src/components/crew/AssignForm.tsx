import { useState, type FormEvent } from 'react';
import { GOODS } from '../../game/config/goods';
import { PLACES } from '../../game/config/places';
import { expectedProfit, maxBudget, runnerAt } from '../../game/crew/posts';
import { money, shortMoney } from '../../game/format';
import { clampQty } from '../../game/quantity';
import type { GoodId, PlaceId, Runner } from '../../game/types';
import { useGame } from '../../state/useGame';
import './AssignForm.css';

interface Props {
  runner: Runner;
}

export function AssignForm({ runner }: Props) {
  const { state: s, play } = useGame();
  const { post } = runner;
  const open = PLACES.filter(p => (runnerAt(s, p.id)?.id ?? runner.id) === runner.id);
  const funds = s.cash + (post?.budget ?? 0);
  const limit = (id: GoodId) => Math.min(maxBudget(id), funds);

  const [place, setPlace] = useState<PlaceId>(post?.place ?? open[0].id);
  const [good, setGood] = useState<GoodId>(post?.good ?? (GOODS.find(g => maxBudget(g.id) <= funds) ?? GOODS[GOODS.length - 1]).id);
  const [text, setText] = useState(String(post?.budget ?? limit(good)));
  const budget = clampQty(Number(text.replace(/[^\d.]/g, '')), limit(good));
  const unchanged = post?.place === place && post.good === good && post.budget === budget;

  const pickGood = (id: GoodId) => {
    setGood(id);
    setText(String(limit(id)));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    play({ type: 'assign', id: runner.id, place, good, budget });
  };

  return (
    <form className="assign" onSubmit={submit}>
      <label>Corner
        <select value={place} onChange={e => setPlace(e.target.value as PlaceId)}>{open.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      </label>
      <label>Product
        <select value={good} onChange={e => pickGood(e.target.value as GoodId)}>{GOODS.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
      </label>
      <label className="budget">Your money to work with
        <input inputMode="numeric" autoComplete="off" value={text} onChange={e => setText(e.target.value)} onBlur={() => setText(String(budget))} />
      </label>
      <p className="hint">
        Should make about {money(expectedProfit(s, runner, { place, good, budget }))} a day. They can carry up to {shortMoney(maxBudget(good))} of this, and you have {shortMoney(funds)}.
      </p>
      <button className="hot" disabled={!budget || unchanged}>{post ? 'Change it' : 'Send them out'}</button>
    </form>
  );
}
