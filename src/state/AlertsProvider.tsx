import { useMemo, useState, type ReactNode } from 'react';
import { AlertsContext } from './AlertsContext';
import { loadAlertSettings, saveAlertSettings, type AlertType } from './alertSettings';

interface Props {
  children: ReactNode;
}

/** Remembers which pop-ups the player wants. This is a display choice, so it never touches the run. */
export function AlertsProvider({ children }: Props) {
  const [settings, setSettings] = useState(loadAlertSettings);
  const alerts = useMemo(() => ({
    settings,
    setAlert: (type: AlertType, on: boolean) => {
      const next = { ...settings, [type]: on };
      saveAlertSettings(next);
      setSettings(next);
    },
  }), [settings]);
  return <AlertsContext value={alerts}>{children}</AlertsContext>;
}
