import { useState, type FormEvent } from 'react';
import { GOODS } from '../../game/config/goods';
import { PLACES } from '../../game/config/places';
import { supplierOf } from '../../game/config/suppliers';
import { beefText } from './beefText';
import { dailyGoal, dailySales, runnerAt } from '../../game/crew/posts';
import { money, percent } from '../../game/format';
import { whyPrice } from '../../game/supplyDemand';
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
  // Start with whatever there's the most of in the stash.
  const stocked = [...GOODS].sort((a, b) => s.stash[b.id] - s.stash[a.id])[0].id;
  const [place, setPlace] = useState<PlaceId>(post?.place ?? open[0].id);
  const [good, setGood] = useState<GoodId>(post?.good ?? stocked);
  const job = { place, good };
  const reason = whyPrice(s, good);
  const switching = post && post.good !== good && post.stock > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    play({ type: 'assign', id: runner.id, place, good });
  };

  return (
    <form className="assign" onSubmit={submit}>
      <label>Corner
        <select value={place} onChange={e => setPlace(e.target.value as PlaceId)}>{open.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      </label>
      <label>Product
        <select value={good} onChange={e => setGood(e.target.value as GoodId)}>{GOODS.map(g => <option key={g.id} value={g.id}>{g.name} ({s.stash[g.id]})</option>)}</select>
      </label>
      <p className="hint">
        {s.stash[good]} in your stash. Should sell about {Math.round(dailySales(s, runner, job))} {supplierOf(good).unit} a day. You'd get {money(dailyGoal(s, runner, job))}, after their {percent(runner.share)}.
        {place !== 'bronx' && ' They only carry 10 at a time, so that takes a driver going back and forth.'}
        {runner.home === place && ' They grew up here, so they sell more and get into less trouble.'}
        {runner.beef === place && ` They have an old beef here, ${beefText(s, place)} somebody comes after them. The stronger you are here, the less that is.`}
        {reason && post?.good !== good && ` ${reason.direction === 'high' ? 'Prices are high' : 'Prices are low'} right now. ${reason.text}`}
        {switching && ` The ${post.stock} ${supplierOf(post.good).unit} they have now goes back to the stash.`}
      </p>
      <button className="hot" disabled={post?.place === place && post.good === good}>{post ? 'Change it' : 'Send them out'}</button>
    </form>
  );
}
