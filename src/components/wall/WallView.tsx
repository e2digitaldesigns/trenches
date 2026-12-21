import type { View } from '../../state/view';
import { ConsiglierePanel } from '../consigliere/ConsiglierePanel';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { DayPanel } from '../office/DayPanel';
import { EventLog } from '../panels/EventLog';
import { PaperPanel } from './PaperPanel';
import { StockBoard } from './StockBoard';
import { TipPanel } from './TipPanel';

interface Props {
  onOpen: OpenDialog;
  onGo: (view: View) => void;
}

export function WallView({ onOpen, onGo }: Props) {
  return (
    <main className="wall">
      <StockBoard onOpen={onOpen} />
      <aside>
        <TipPanel />
        <PaperPanel onOpen={onOpen} />
        <DayPanel here="wall" onGo={onGo} onOpen={onOpen} />
      </aside>
      <ConsiglierePanel onOpen={onOpen} />
      <EventLog onOpen={onOpen} />
    </main>
  );
}
