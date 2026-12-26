import { lieutenant, runners } from '../../game/crew/members';
import { reviewRunner } from '../../game/crew/review';
import { useGame } from '../../state/useGame';
import { Tabs, type Tab } from '../common/Tabs';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { DriverRow } from './DriverRow';
import { GuardRow } from './GuardRow';
import { LawyerRow } from './LawyerRow';
import { RunnerRow } from './RunnerRow';
import './CrewTabs.css';

interface Props {
  onOpen: OpenDialog;
  /** The open tab, in the same order as the hire window's: runners, drivers, muscle, lawyers. */
  tab: number;
  onTab: (tab: number) => void;
}

/** Your people, one role at a time. A tab that needs you is marked. */
export function CrewTabs({ onOpen, tab, onTab }: Props) {
  const { state: s } = useGame();
  const boss = lieutenant(s);
  const team = boss ? [boss, ...runners(s)] : s.crew;
  const runnersNeed = runners(s).some(r => !r.post || reviewRunner(s, r).some(f => f.flag));
  const muscleNeeds = s.muscle.some(m => m.guards === null && !m.watching);
  const none = (who: string) => <p className="nobody">No {who} yet. Find them under Hire.</p>;
  const label = (name: string, count: number, needs = false) => `${name} ${count}${needs ? ' •' : ''}`;

  const tabs: Tab[] = [
    { name: label('Runners', team.length, runnersNeed), content: team.length ? team.map(r => <RunnerRow key={r.id} runner={r} onOpen={onOpen} />) : none('runners') },
    { name: label('Drivers', s.drivers.length), content: s.drivers.length ? s.drivers.map(d => <DriverRow key={d.id} driver={d} onOpen={onOpen} />) : none('drivers') },
    { name: label('Muscle', s.muscle.length, muscleNeeds), content: s.muscle.length ? s.muscle.map(m => <GuardRow key={m.id} guard={m} onOpen={onOpen} />) : none('muscle') },
    { name: label('Lawyers', s.lawyers.length), content: s.lawyers.length ? s.lawyers.map(l => <LawyerRow key={l.id} lawyer={l} onOpen={onOpen} />) : none('lawyers') },
  ];
  return <div className="crew-tabs"><Tabs label="Your people" tabs={tabs} open={tab} onChange={onTab} /></div>;
}
