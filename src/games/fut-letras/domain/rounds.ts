import {levelVowels,type LevelId,type Vowel} from '../levels.js';
import {initialTargetLayout,type VowelTargetConfig} from '../match-config.js';
export interface Round {readonly vowel:Vowel;readonly layout:readonly VowelTargetConfig[]}
function shuffle<T>(input:readonly T[],random:()=>number):T[]{const list=[...input];for(let i=list.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))));[list[i],list[j]]=[list[j],list[i]];}return list;}
export function createRounds(level:LevelId,random:()=>number=Math.random):Round[]{
 const count=level===1?2:level===2?4:5,z=initialTargetLayout[0].position[2];
 const slots:readonly (readonly [number,number,number])[]=level===1?[[-3.8,3.3,z],[3.8,3.3,z]]:level===2?[[-4.2,3.8,z],[-3.8,1.4,z],[3.8,1.4,z],[4.2,3.8,z]]:initialTargetLayout.map(t=>t.position);
 let previous:readonly VowelTargetConfig[]=[];
 return levelVowels[level].map(vowel=>{
  const distractors=shuffle(initialTargetLayout.filter(t=>t.vowel!==vowel),random).slice(0,count-1),chosen=shuffle([initialTargetLayout.find(t=>t.vowel===vowel)!,...distractors],random);let positions=shuffle(slots,random);
  if(previous.length&&chosen.some((t,i)=>previous.some(old=>old.vowel===t.vowel&&old.position.join()===positions[i].join()))){
   // A cyclic permutation of the previous occupied slots guarantees that every retained letter moves.
   const used=new Set<string>();positions=chosen.map(t=>{const old=previous.find(p=>p.vowel===t.vowel);if(old)used.add(old.position.join());return old?.position;}) as (readonly [number,number,number])[];
   const free=slots.filter(position=>!used.has(position.join()));positions=positions.map(position=>position??free.shift()!);positions.push(positions.shift()!);
  }
  const layout=chosen.map((target,i)=>({...target,position:positions[i]}));previous=layout;return{vowel,layout};
 });
}
