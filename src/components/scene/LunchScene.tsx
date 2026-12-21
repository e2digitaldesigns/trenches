import { EncounterStage } from './EncounterStage';
import { Neighbor } from './Neighbor';

const restaurant = (
  <>
    <path d="M110 20h196v84H110z" fill="#d9658a" />
    <path d="M118 104V66h24v38zM148 104V40h20l6 10v54zM184 104V56h28v48zM218 104V34h26v70zM250 104V62h22v42zM278 104V48h20v56z" fill="#3b1d5c" />
    <path d="M110 20h196v84H110zM175 20v84M241 20v84" fill="none" stroke="#7a4a2f" strokeWidth="6" />
    <path d="M140 134h150l12 34H128z" fill="#fbeedb" />
    <path d="M134 126h162v10H134z" fill="#fff6e6" />
    <path d="M168 126v-14M160 98h16q0 14-8 14t-8-14zM256 126v-14M248 98h16q0 14-8 14t-8-14z" fill="#c8321f" stroke="#fbeedb" strokeWidth="2" />
    <path d="M194 126q18-16 38 0z" fill="#ffd98a" />
  </>
);

/** Somebody else is paying, which should worry you. */
export function LunchScene() {
  return (
    <EncounterStage background="#5a2338" heroX={62} lights={restaurant}>
      <Neighbor x={366} look={{ coat: '#2b2f4a', shade: '#1f2238', legs: '#171a2b', skin: '#e0a986', hair: '#c9c3bd' }} />
    </EncounterStage>
  );
}
