import './Train.css';
import { TrainCar } from './TrainCar';

interface Props {
  color: string;
}

export function Train({ color }: Props) {
  return <g className="train">{[-30, 246, 522, 798].map(x => <TrainCar key={x} x={x} color={color} />)}</g>;
}
