import { CylinderGeometry, Group, TorusGeometry } from 'three';
import { mesh } from './primitives.js';
import { finish, limb, numberPatch, optimizeSculpt, oval, round, stroke } from './sculpt.js';

export interface FootballCharacter {
  readonly root: Group;
  readonly rig: {readonly torso:Group;readonly head:Group;readonly leftArm:Group;readonly rightArm:Group;readonly leftLeg:Group;readonly rightLeg:Group};
  updateIdle(seconds:number):void;
}
export function createFootballCharacter():FootballCharacter {
  const root=new Group();root.name='football-robot';root.rotation.y=Math.PI+.1;
  const porcelain=finish('#edf3fa'),blue=finish('#236cce'),indigo=finish('#463e9d'),silver=finish('#9fb8cb'),rubber=finish('#263b56','rubber'),lens=finish('#112f50'),aqua=finish('#6aeeff');
  aqua.emissive.set('#1bbeda');aqua.emissiveIntensity=.6;lens.roughness=.19;
  const torso=new Group();root.add(torso);
  round(torso,[1.07,1.04,.77],[0,1.95,0],blue,.26,'sport-shell');
  round(torso,[.79,.68,.055],[0,1.94,-.404],indigo,.14,'back-number-panel');
  numberPatch(torso,'1',[0,1.93,-.441],.6,'#f4fcff',true);
  round(torso,[.71,.63,.04],[0,1.97,.405],porcelain,.15,'chest-insert');
  numberPatch(torso,'1',[0,1.96,.433],.43,'#236cce');
  for(const sign of [-1,1]) {
    round(torso,[.095,.58,.04],[sign*.43,1.91,-.395],aqua,.035,'jersey-piping');
    oval(torso,[.3,.28,.3],[sign*.52,2.22,0],indigo);
  }
  round(torso,[.95,.32,.7],[0,1.34,0],indigo,.13,'armored-shorts');
  round(torso,[.69,.12,.05],[0,1.4,-.36],porcelain,.04,'waist-trim');
  limb(torso,[0,2.4,0],[0,2.65,0],.17,rubber);
  const head=new Group();head.position.y=2.98;head.name='helmet-rig';torso.add(head);
  oval(head,[1.56,1.23,1.18],[0,.01,0],porcelain,32);
  round(head,[1.32,.81,.15],[0,-.035,.515],indigo,.22,'visor-rim');
  round(head,[1.18,.67,.1],[0,-.025,.61],lens,.19,'glass-visor');
  round(head,[.92,.035,.02],[0,.205,.673],silver,.01,'visor-highlight');
  for(const sign of [-1,1]) {
    oval(head,[.16,.23,.045],[sign*.255,.055,.674],aqua,24);
    oval(head,[.045,.065,.02],[sign*.255-.025,.105,.7],porcelain,12);
    const pod=mesh(head,new CylinderGeometry(.255,.255,.15,24),indigo,[sign*.785,.01,0],'ear-housing');pod.rotation.z=Math.PI/2;
    const rim=mesh(head,new CylinderGeometry(.205,.205,.16,24),silver,[sign*.805,.01,0],'ear-rim');rim.rotation.z=Math.PI/2;
    const light=mesh(head,new CylinderGeometry(.165,.165,.175,24),aqua,[sign*.815,.01,0],'ear-light');light.rotation.z=Math.PI/2;
  }
  stroke(head,[[-.18,-.18,.675],[0,-.25,.687],[.18,-.18,.675]],.027,aqua);
  round(head,[.85,.56,.07],[0,.025,-.542],indigo,.16,'rear-helmet-panel');
  round(head,[.2,.66,.06],[0,.04,-.589],blue,.055,'helmet-center-band');
  for(const sign of [-1,1])for(let i=0;i<3;i++)round(head,[.19,.045,.025],[sign*.25,-.12+i*.105,-.588],silver,.018,'helmet-vent');
  limb(head,[0,.55,-.09],[0,.79,-.09],.045,indigo);oval(head,[.19,.19,.19],[0,.86,-.09],aqua,18);
  function arm(sign:number):Group {
    const pivot=new Group();pivot.position.set(sign*.52,2.21,0);torso.add(pivot);
    oval(pivot,[.4,.4,.43],[0,0,0],indigo);
    limb(pivot,[sign*.07,-.13,0],[sign*.19,-.42,.035],.16,porcelain);
    oval(pivot,[.3,.3,.3],[sign*.2,-.43,.04],rubber);
    limb(pivot,[sign*.21,-.5,.06],[sign*.28,-.73,.13],.165,porcelain);
    round(pivot,[.23,.2,.24],[sign*.29,-.82,.16],indigo,.085,'football-glove');
    round(pivot,[.19,.13,.04],[sign*.29,-.83,.3],aqua,.04,'glove-pad');
    return pivot;
  }
  function leg(sign:number):Group {
    const pivot=new Group();pivot.position.set(sign*.28,1.24,0);root.add(pivot);
    oval(pivot,[.34,.34,.34],[0,0,0],rubber);
    limb(pivot,[0,-.1,0],[0,-.42,.02],.185,porcelain);
    oval(pivot,[.33,.3,.33],[0,-.46,.02],indigo);
    limb(pivot,[0,-.52,.025],[0,-.86,.035],.17,porcelain);
    round(pivot,[.24,.21,.035],[0,-.7,.196],blue,.07,'shin-guard');
    round(pivot,[.47,.3,.73],[0,-1.03,.13],blue,.13,'football-boot');
    round(pivot,[.48,.085,.76],[0,-1.165,.13],rubber,.035,'grip-sole');
    round(pivot,[.48,.075,.7],[0,-1.104,.14],porcelain,.035,'boot-midsole');
    for(let i=0;i<3;i++)round(pivot,[.27,.026,.04],[0,-.9,.18+i*.085],porcelain,.01,'boot-lace');
    return pivot;
  }
  const leftArm=arm(-1),rightArm=arm(1),leftLeg=leg(-1),rightLeg=leg(1);optimizeSculpt(root);
  return {root,rig:{torso,head,leftArm,rightArm,leftLeg,rightLeg},updateIdle(seconds){
    torso.position.y=Math.sin(seconds*1.8)*.022;
    head.rotation.y=.09+Math.sin(seconds*.65)*.055;
    leftArm.rotation.z=-.08+Math.sin(seconds*1.3)*.022;rightArm.rotation.z=.08-Math.sin(seconds*1.3)*.022;
  }};
}
