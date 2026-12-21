import { createContext } from 'react';
import type { AlertSettings, AlertType } from './alertSettings';

export interface Alerts {
  settings: AlertSettings;
  setAlert: (type: AlertType, on: boolean) => void;
}

export const AlertsContext = createContext<Alerts | null>(null);
