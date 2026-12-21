import { EncounterStage } from './EncounterStage';
import { Neighbor } from './Neighbor';

/** A model of the neighborhood, with his name on most of it. */
const showroom = (
  <>
    <path d="M110 30h190v60H110z" fill="#2f8f8b" />
    <path d="M124 78V56h18v22zM150 78V44h22v34zM180 78V60h16v18zM204 78V40h24v38zM236 78V54h18v24zM262 78V48h22v30z" fill="#8fe0c8" />
    <path d="M118 138h180v30H118z" fill="#5c3a4a" />
    <path d="M110 130h196v10H110z" fill="#fbeedb" />
    <path d="M134 130v-18h16v18zM158 130v-28h18v28zM186 130v-14h14v14zM210 130v-34h18v34zM238 130v-20h16v20zM264 130v-26h18v26z" fill="#d9591c" />
  </>
);

export function VossScene() {
  return (
    <EncounterStage background="#1f3a44" heroX={62} lights={showroom}>
      <Neighbor x={366} look={{ coat: '#f0e6d8', shade: '#d9cbb8', legs: '#cdbfac', skin: '#e0a986', hair: '#e8d9a8' }} />
    </EncounterStage>
  );
}
