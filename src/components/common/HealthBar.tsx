import './HealthBar.css';

interface Props {
  health: number;
}

export function HealthBar({ health }: Props) {
  return (
    <>
      <p>Health {health}</p>
      <div className="health-bar"><i style={{ width: `${health}%` }} /></div>
    </>
  );
}
