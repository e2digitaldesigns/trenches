import { useState } from 'react';
import { canTurnOff } from './alertSettings';
import { useAlerts } from './useAlerts';
import { useGame } from './useGame';

/** Steps through the news from the last move, skipping anything the player turned off. */
export function useNotices() {
  const { run, state } = useGame();
  const { settings } = useAlerts();
  const [seen, setSeen] = useState({ turn: -1, count: 0 });
  const turn = run.moves.length;
  const start = seen.turn === turn ? seen.count : 0;
  const index = state.notices.findIndex((notice, i) => i >= start && (!canTurnOff(notice.type) || settings[notice.type]));
  return {
    notice: index < 0 ? null : state.notices[index],
    dismiss: () => setSeen({ turn, count: index + 1 }),
  };
}
