import { EncounterStage } from './EncounterStage';
import { Neighbor } from './Neighbor';

/** Your office, with somebody in it who shouldn't be. */
const office = (
  <>
    <path d="M110 24h190v84H110z" fill="#1a1446" />
    <path d="M118 108V72h22v36zM146 108V56h26v52zM180 108V80h20v28zM208 108V48h28v60zM244 108V70h22v38zM272 108V60h22v48z" fill="#3b1d5c" />
    <path d="M152 64h6v8h-6zM214 58h6v8h-6zM224 74h6v8h-6zM278 70h6v8h-6z" fill="#ffc98a" />
    <path d="M110 24h190v84H110zM205 24v84" fill="none" stroke="#1c0c1a" strokeWidth="7" />
    <path d="M128 128h160v40H128z" fill="#7a4a2f" />
    <path d="M120 120h176v10H120z" fill="#96613f" />
    <path d="M222 120v-7h44v7zM226 113v-6h38v6zM224 107v-6h40v6z" fill="#fbeedb" />
  </>
);

export function DoyleScene() {
  return (
    <EncounterStage background="#4a2833" heroX={62} lights={office}>
      <Neighbor x={366} look={{ coat: '#5c5f78', shade: '#494c63', legs: '#2a2c3d', skin: '#d79c78', hair: '#7a3b24', long: true }} />
      <path d="M382 128h34v26h-34zM392 128v-7h14v7" fill="#241019" stroke="#241019" strokeWidth="3" />
    </EncounterStage>
  );
}
