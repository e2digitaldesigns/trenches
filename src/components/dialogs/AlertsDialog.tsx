import { ALERTS } from '../../state/alertSettings';
import { useAlerts } from '../../state/useAlerts';
import './AlertsDialog.css';
import { Dialog } from './Dialog';

interface Props {
  onClose: () => void;
}

export function AlertsDialog({ onClose }: Props) {
  const { settings, setAlert } = useAlerts();
  return (
    <Dialog onClose={onClose}>
      <h2>Pop-up alerts</h2>
      <p>Pick what stops the game to tell you. Everything still shows up in the log.</p>
      {ALERTS.map(({ type, label }) => (
        <label key={type} className="alert-switch">
          {label}
          <input type="checkbox" role="switch" checked={settings[type]} onChange={e => setAlert(type, e.target.checked)} />
        </label>
      ))}
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
