import {CylinderGeometry,ExtrudeGeometry,Group,Shape,SphereGeometry,TorusGeometry} from 'three';
import type {ShapesCharacterId} from '../characters.js';
import {box,part} from './primitives.js';
import {curve,oval,type CharacterMaterials} from './character-parts.js';
export function addCharacterHead(root:Group,id:ShapesCharacterId,m:CharacterMaterials):void {
 oval(root,[0,1.86,0],[.15,.21,.15],m.skin);oval(root,[0,2.37,0],[.55,.6,.49],m.skin);
 for(const side of [-1,1]){oval(root,[side*.53,2.3,0],[.115,.16,.1],m.skin);oval(root,[side*.565,2.3,-.05],[.055,.085,.035],m.blush);}
 const cap=part(root,new SphereGeometry(.59,24,16,0,Math.PI*2,0,Math.PI*.68),id==='ninja'?m.outfit:m.hair,[0,2.55,.08]);cap.scale.set(.98,.9,.87);
 if(id!=='ninja'){
  const sweep=id==='menina'||id==='princesa'?-1:1,short=id==='huck';
  for(const [points,radius]of [
   [[[-.4,2.68,-.1],[-.22,short?2.98:3.05,-.17],[.22,2.78,-.36]],.15],
   [[[-.25,2.85,.05],[.12,short?3:3.12,-.12],[.46,2.78,-.28]],.17],
   [[[0,2.88,.12],[.36,short?3:3.09,.03],[.5,2.82,-.05]],.12],
   [[[-.4,2.7,-.11],[-.2,2.89,-.34],[.18,2.65,-.44]],.1],
  ] as const)curve(root,points.map(p=>[p[0]*sweep,p[1],p[2]]),radius,m.hair,true);
  for(let i=0;i<6;i++){const x=-.4+i*.15;curve(root,[[x,2.92,.13],[x+.04,2.72,.56],[x+.07,2.33,.46]],.055,m.hair,true);}
  for(const side of [-1,1])curve(root,[[side*.43,2.78,.1],[side*.52,2.53,.17],[side*.48,2.24,.13]],.09,m.hair,true);
 }
 for(const side of [-1,1]){
  oval(root,[side*.205,2.435,-.455],[.145,.174,.055],m.white);
  oval(root,[side*.195+.015,2.435,-.507],[.084,.106,.017],m.iris);oval(root,[side*.195+.015,2.435,-.524],[.051,.074,.012],m.dark);
  oval(root,[side*.195-.013,2.48,-.54],[.029,.036,.01],m.white);oval(root,[side*.195+.037,2.41,-.54],[.012,.015,.008],m.white);
  const lift=id==='huck'?.015:.04;curve(root,[[side*.08,2.655,-.475],[side*.205,2.69+lift,-.46],[side*.34,2.65,-.43]],.035,m.hair);
  oval(root,[side*.335,2.22,-.385],[.09,.045,.022],m.blush);
  if(id==='menina'||id==='princesa')for(let lash=0;lash<2;lash++)curve(root,[[side*.32,2.53,-.5],[side*(.37+lash*.025),2.565+lash*.035,-.49]],.012,m.hair);
 }
 oval(root,[0,2.32,-.491],[.09,.105,.095],m.skin);
 if(id==='ninja'){
  oval(root,[0,2.14,-.2],[.48,.25,.32],m.outfit);curve(root,[[-.35,2.19,-.49],[0,2.21,-.535],[.35,2.19,-.49]],.018,m.pants);
  const band=part(root,new CylinderGeometry(.565,.565,.17,32),m.accent,[0,2.69,.06]);band.scale.z=.88;
  for(const side of [-1,1])curve(root,[[side*.15,2.62,.5],[side*.28,2.45,.64],[side*.42,2.46,.64]],.065,m.accent,true);
 }else{
  const mouth=new Shape();mouth.moveTo(-.145,.035);mouth.quadraticCurveTo(0,.015,.145,.035);mouth.bezierCurveTo(.12,-.09,-.12,-.09,-.145,.035);const darkMouth=part(root,new ExtrudeGeometry(mouth,{depth:.008,bevelEnabled:false}),m.dark,[0,2.15,-.487]);darkMouth.rotation.y=Math.PI;
  const teeth=new Shape();teeth.moveTo(-.115,.028);teeth.quadraticCurveTo(0,.008,.115,.028);teeth.lineTo(.09,-.004);teeth.quadraticCurveTo(0,-.016,-.09,-.004);teeth.closePath();const tooth=part(root,new ExtrudeGeometry(teeth,{depth:.005,bevelEnabled:false}),m.white,[0,2.15,-.498]);tooth.rotation.y=Math.PI;oval(root,[0,2.1,-.5],[.065,.018,.006],m.blush);
 }
 if(id==='menina'){
  const tie=part(root,new TorusGeometry(.12,.038,6,20),m.accent,[.35,2.89,.35]);tie.rotation.x=.4;
  curve(root,[[.34,2.91,.31],[.68,2.75,.52],[.67,2.2,.62]],.19,m.hair,true);curve(root,[[.39,2.91,.33],[.62,2.67,.64],[.58,2.2,.69]],.065,m.hair,true);
 }
 if(id==='princesa'){
  for(const side of [-1,1]){curve(root,[[side*.45,2.77,.18],[side*.5,2.25,.34],[side*.42,1.87,.36]],.155,m.hair,true);curve(root,[[side*.48,2.6,.35],[side*.51,2.22,.45],[side*.34,1.91,.39]],.04,m.hair,true);}
  const crown=part(root,new CylinderGeometry(.38,.4,.1,24),m.accent,[0,3.01,-.16]);crown.scale.z=.8;
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;part(root,new CylinderGeometry(0,.105,.23,5),m.accent,[Math.sin(a)*.34,3.16,Math.cos(a)*.27-.16]);oval(root,[Math.sin(a)*.34,3.285,Math.cos(a)*.27+.03],[.035,.035,.035],m.white);}
  oval(root,[0,3.07,-.48],[.075,.1,.035],m.outfit);
 }
 if(id==='huck'){
  const band=part(root,new CylinderGeometry(.555,.555,.1,24),m.accent,[0,2.69,.06]);band.scale.z=.9;
 }
}
