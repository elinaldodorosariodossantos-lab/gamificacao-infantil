import {createRunnerRig,rigPart,skinRunner} from './runner-rig.js';
﻿import {CylinderGeometry,ExtrudeGeometry,Group,Shape} from 'three';
import type {ShapesCharacterId} from '../characters.js';
import {box,part} from './primitives.js';
import {characterMaterials,curve,hand,limb,oval,type CharacterMaterials} from './character-parts.js';
import {addCharacterHead} from './character-head.js';
function sneaker(root:Group,position:[number,number,number],rotation:number,m:CharacterMaterials):void {
 const shoe=new Group();oval(shoe,[0,0,-.03],[.225,.17,.38],m.outfit);box(shoe,[.46,.105,.77],[0,-.12,-.04],m.white,.05);box(shoe,[.41,.025,.67],[0,-.181,-.04],m.sole,.02);
 for(let i=0;i<4;i++)box(shoe,[.29,.017,.035],[0,.15,-.22+i*.085],m.white,.008);
 for(const side of [-1,1]){const stripe=box(shoe,[.022,.055,.3],[side*.217,.02,-.02],m.white,.012);stripe.rotation.x=.2;}
 for(let i=0;i<5;i++)box(shoe,[.3,.012,.022],[0,-.2,-.25+i*.1],m.dark,.004);
 shoe.rotation.x=rotation;shoe.position.set(...position);root.add(shoe);
}
/** Original shared cast: detailed faces, swept hair, layered sportswear and adventure poses. */
export function createShapesCharacter(id:ShapesCharacterId='menino'):Group {
 const root=new Group();root.name='shapes-character-'+id;root.userData.characterId=id;const m=characterMaterials(id),strong=id==='huck',width=strong?1.13:1;
 oval(root,[0,1.38,0],[.43*width,.47,.285],m.outfit);oval(root,[0,1.04,.01],[.35*width,.18,.27],m.pants);
 const {rig,bones}=createRunnerRig(root,width);
 for(const [index,side]of [-1,1].entries()){
  const hip:[number,number,number]=[side*.22,.99,0],knee:[number,number,number]=[side*.23,.60,0],ankle:[number,number,number]=[side*.24,.23,0];
  const thigh=rigPart(root,bones,rig.hips[index],'thigh-'+side),shin=rigPart(root,bones,rig.knees[index],'shin-'+side),foot=rigPart(root,bones,rig.ankles[index],'foot-'+side);
  limb(thigh,hip,knee,strong?.19:.17,m.pants);oval(shin,knee,[.17,.16,.16],m.pants);limb(shin,knee,ankle,.15,m.pants);oval(foot,[ankle[0],ankle[1]-.015,0],[.16,.075,.17],m.white);sneaker(foot,ankle,0,m);
  const shoulder:[number,number,number]=[side*.44*width,1.65,0],elbow:[number,number,number]=[side*.57*width,1.36,-.04],fist:[number,number,number]=[side*.60*width,1.22,-.22];
  const arm=rigPart(root,bones,rig.shoulders[index],'upper-arm-'+side),forearm=rigPart(root,bones,rig.elbows[index],'forearm-'+side);
  oval(arm,shoulder,[strong?.255:.205,strong?.25:.215,.21],strong?m.skin:id==='princesa'?m.outfit:id==='ninja'?m.outfit:m.white);
  limb(arm,shoulder,elbow,strong?.19:.135,strong?m.skin:id==='ninja'?m.outfit:m.white);oval(forearm,elbow,[strong?.18:.12,.12,.12],strong?m.skin:id==='ninja'?m.outfit:m.white);limb(forearm,elbow,fist,strong?.155:.105,m.skin);hand(forearm,fist,m,strong);
  if(strong||id==='ninja')oval(forearm,[fist[0],fist[1]-.035,fist[2]+.06],[strong?.175:.13,.08,.14],m.accent);
 }
 if(id==='menino'||id==='menina'){
  oval(root,[0,1.77,.19],[.31,.16,.18],m.pants);oval(root,[0,1.81,.2],[.26,.115,.16],m.outfit);
  box(root,[.032,.64,.025],[0,1.38,-.288],m.white,.006);box(root,[.065,.1,.035],[0,1.34,-.31],m.accent,.015);
  for(const side of [-1,1]){const pocket=box(root,[.22,.16,.035],[side*.22,1.2,-.23],m.outfit,.035);pocket.rotation.z=side*.12;curve(root,[[side*.32,1.2,-.245],[side*.21,1.16,-.27],[side*.12,1.2,-.255]],.009,m.white);}
 }
 if(id==='ninja'){box(root,[.73,.13,.58],[0,1.08,0],m.accent,.03);const strap=box(root,[.11,.78,.04],[0,1.43,-.285],m.accent,.025);strap.rotation.z=.55;for(const side of [-1,1]){const tie=box(root,[.075,.38,.05],[side*.08,.89,-.3],m.accent,.02);tie.rotation.z=side*.2;}}
 if(id==='princesa'){
  part(root,new CylinderGeometry(.3,.53,.52,32,1,false),m.outfit,[0,.98,0]);const hem=part(root,new CylinderGeometry(.54,.54,.055,32),m.accent,[0,.72,0]);hem.scale.z=.92;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;curve(root,[[Math.sin(a)*.29,1.23,Math.cos(a)*.25],[Math.sin(a)*.37,1,Math.cos(a)*.34],[Math.sin(a)*.5,.76,Math.cos(a)*.46]],.025,m.white);}
  box(root,[.7,.11,.57],[0,1.23,0],m.accent,.035);oval(root,[0,1.59,-.285],[.07,.095,.035],m.accent);
 }
 if(strong){for(const side of [-1,1]){oval(root,[side*.21,1.53,-.2],[.21,.18,.12],m.outfit);box(root,[.08,.38,.045],[side*.31,1.45,-.27],m.accent,.02);}box(root,[.64,.12,.055],[0,1.12,-.27],m.accent,.025);}
 if(id==='menina'){
  const star=new Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.05:.11;if(i===0)star.moveTo(Math.cos(a)*r,Math.sin(a)*r);else star.lineTo(Math.cos(a)*r,Math.sin(a)*r);}star.closePath();part(root,new ExtrudeGeometry(star,{depth:.015,bevelEnabled:false}),m.white,[.2,1.53,-.29]);
 }
 addCharacterHead(root,id,m);skinRunner(root,bones);return root;
}
export const createTemporaryRunner=()=>createShapesCharacter('menino');
