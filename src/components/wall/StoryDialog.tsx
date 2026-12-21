import { useState } from 'react';
import { COMPANIES, companyById, PAPER } from '../../game/config/wall';
import type { StockId, StoryKind } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { FrontPage } from './FrontPage';
import './StoryDialog.css';

const KINDS: readonly { kind: StoryKind; label: string }[] = [{ kind: 'smear', label: 'Tear it down' }, { kind: 'puff', label: 'Talk it up' }];
const percent = (n: number) => Math.round(n * 100);

interface Props {
  onClose: () => void;
}

export function StoryDialog({ onClose }: Props) {
  const { state: s, play } = useGame();
  const [stock, setStock] = useState<StockId>('royal');
  const [kind, setKind] = useState<StoryKind>('smear');
  const { paper } = s.wall;
  if (!paper) return null;
  const company = companyById(stock);
  const trust = paper.trust / 100;
  // The effects are powers of e, so this turns them into the percentages people think in.
  const [low, high] = PAPER[kind].map(n => Math.abs(percent(Math.exp(n * trust * (kind === 'smear' ? -1 : 1)) - 1)));
  const cost = kind === 'smear' ? PAPER.smearCosts : PAPER.puffCosts;
  return (
    <Dialog onClose={onClose}>
      <FrontPage headline={company[kind]} day={s.day} />
      <h2>Run a story</h2>
      <label className="story-pick">Company
        <select value={stock} onChange={e => setStock(e.target.value as StockId)}>{COMPANIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </label>
      <div className="story-kinds">
        {KINDS.map(option => <button key={option.kind} aria-pressed={kind === option.kind} onClick={() => setKind(option.kind)}>{option.label}</button>)}
      </div>
      <p>{company.name} should {kind === 'smear' ? 'drop' : 'jump'} {low}% to {high}%, and {companyById(company.rival).name} will go {kind === 'smear' ? 'up' : 'down'} by less. It costs you {cost} points of trust.</p>
      <div className="dialog-buttons">
        <button onClick={onClose}>Not yet</button>
        <button className="hot" onClick={() => { play({ type: 'runStory', stock, kind }); onClose(); }}>Print it</button>
      </div>
      <p className="hint">It isn't true, so it falls apart within {PAPER.lasts} days and the price comes back. The SEC looks at anything you traded in either company just before the story, or while it's running.</p>
    </Dialog>
  );
}
