import { useContext } from 'react';
import { AlertsContext } from './AlertsContext';

export function useAlerts() {
  const alerts = useContext(AlertsContext);
  if (!alerts) throw new Error('useAlerts needs an AlertsProvider above it');
  return alerts;
}
