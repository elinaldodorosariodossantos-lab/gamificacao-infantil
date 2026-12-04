import { Group, LatheGeometry, Mesh, TorusGeometry, Vector2 } from 'three';
import { mesh } from './primitives.js';
import { finish, limb, numberPatch, optimizeSculpt, oval, round, stroke } from './sculpt.js';

export interface GoalkeeperModel {
  readonly root: Group;
  readonly torso: Group;
  readonly leftArm: Group;
  readonly rightArm: Group;
  updateIdle(seconds: number): void;
}
export function createGoalkeeper(): GoalkeeperModel {
  const root=new Group();root.name='goalkeeper';root.position.set(0,0,-24.5);
  const skin=finish('#d99a72','skin'),cheek=finish('#d18b70','skin'),earInside=finish('#b87561','skin');
  const jersey=finish('#edb632','fabric'),navy=finish('#20375d','fabric'),white=finish('#f3f5ef','fabric');
  const hair=finish('#392b29','rubber'),hairLight=finish('#53372c','rubber'),eyeWhite=finish('#fffdf3','skin'),iris=finish('#65442c','shell'),pupil=finish('#101b2b','shell');
  const glove=finish('#f4f4e9','rubber'),gloveBlue=finish('#3b91b8','rubber'),boot=finish('#17283f','rubber');
  const torso=new Group();root.add(torso);
  const profile=[[.43,0],[.52,.12],[.57,.55],[.65,.98],[.57,1.13],[.28,1.19]].map(([x,y])=>new Vector2(x,y));
  const shirt=mesh(torso,new LatheGeometry(profile,24),jersey,[0,1.77,0],'tailored-jersey');shirt.scale.z=.7;
  mesh(torso,new TorusGeometry(.25,.055,8,28),navy,[0,2.99,0],'jersey-collar').rotation.x=Math.PI/2;
  for(const side of [-1,1]) {
    round(torso,[.61,.5,.66],[side*.32,1.62,0],navy,.13,'short-leg');
    round(torso,[.085,.42,.04],[side*.5,2.42,.35],navy,.025,'jersey-side-trim');
    oval(torso,[.16,.18,.04],[side*.28,2.63,.39],white);
  }
  round(torso,[1.12,.16,.68],[0,1.84,0],navy,.06,'waistband');
  numberPatch(torso,'1',[0,2.37,.435],.55,'#263957');
  limb(torso,[0,2.93,0],[0,3.21,0],.19,skin);
  const head=new Group();head.name='sculpted-head';head.position.set(0,3.69,.04);torso.add(head);
  const face=oval(head,[1.45,1.57,1.29],[0,0,0],skin,32);
  const positions=face.geometry.getAttribute('position');
  for(let i=0;i<positions.count;i++){const y=positions.getY(i);if(y<-.15)positions.setX(i,positions.getX(i)*(.87+.13*(y+1)/.85));}face.geometry.computeVertexNormals();
  for(const sign of [-1,1]) {
    oval(head,[.27,.4,.2],[sign*.72,-.035,-.02],skin);
    oval(head,[.13,.23,.06],[sign*.765,-.035,.075],earInside);
    oval(head,[.38,.26,.13],[sign*.38,-.16,.515],cheek);
    oval(head,[.43,.51,.16],[sign*.27,.08,.594],eyeWhite,24);
    oval(head,[.29,.34,.08],[sign*.265,.065,.681],iris,24);
    oval(head,[.165,.22,.04],[sign*.265,.065,.725],pupil);
    oval(head,[.065,.09,.025],[sign*.265-.035,.126,.751],eyeWhite,14);
    oval(head,[.026,.036,.018],[sign*.265+.034,.029,.75],eyeWhite,12);
    stroke(head,[[sign*.1,.355,.611],[sign*.26,.395,.616],[sign*.43,.33,.55]],.037,hair);
  }
  oval(head,[.19,.22,.22],[0,-.105,.665],skin,24);
  stroke(head,[[-.2,-.287,.585],[0,-.335,.634],[.2,-.287,.585]],.027,earInside);
  round(head,[.28,.064,.028],[0,-.302,.635],eyeWhite,.02,'smile');
  oval(head,[1.43,.72,1.2],[0,.53,-.12],hair,24);
  // Mechas modeladas em curvas, com silhueta e volume próprios.
  for(let i=0;i<6;i++) {
    const x=-.53+i*.19;
    stroke(head,[[x,.36,.42],[x-.12,.65,.5],[x+.02,.8,.39],[x+.2,.58,.29]],.115,i%2?hair:hairLight);
  }
  stroke(head,[[-.58,.24,-.08],[-.63,.42,.24],[-.42,.57,.46]],.12,hair);
  for(const sign of [-1,1]) {
    limb(root,[sign*.34,1.54,0],[sign*.69,.94,.15],.235,skin);
    oval(root,[.42,.4,.4],[sign*.7,.93,.14],skin);
    limb(root,[sign*.7,.91,.15],[sign*.96,.32,.16],.19,white);
    limb(root,[sign*.77,.77,.15],[sign*.82,.65,.15],.202,navy);
    round(root,[.57,.29,.9],[sign*.98,.19,.36],boot,.12,'football-boot');
    round(root,[.59,.085,.92],[sign*.98,.065,.36],glove,.035,'boot-sole');
    round(root,[.04,.075,.39],[sign*.98+sign*.28,.22,.4],jersey,.02,'boot-stripe');
  }
  function arm(sign:number):Group {
    const pivot=new Group();pivot.position.set(sign*.56,2.72,0);torso.add(pivot);
    limb(pivot,[0,0,0],[sign*.44,-.14,.02],.25,jersey);
    limb(pivot,[sign*.38,-.13,.02],[sign*.58,-.17,.05],.21,navy);
    limb(pivot,[sign*.52,-.15,.05],[sign*.9,.23,.2],.18,skin);
    limb(pivot,[sign*.85,.19,.19],[sign*1.01,.32,.22],.21,gloveBlue);
    const hand=new Group();hand.position.set(sign*1.05,.43,.25);hand.rotation.z=-sign*.12;pivot.add(hand);
    round(hand,[.34,.38,.22],[0,0,0],glove,.09,'padded-palm');
    round(hand,[.26,.23,.035],[0,-.03,.127],gloveBlue,.06,'palm-grip');
    for(let finger=0;finger<4;finger++)limb(hand,[-.125+finger*.083,.1,0],[-.125+finger*.083,.28-Math.abs(finger-1.5)*.035,.015],.045,glove);
    limb(hand,[-sign*.15,-.025,.035],[-sign*.24,.09,.04],.066,glove);
    return pivot;
  }
  const leftArm=arm(-1),rightArm=arm(1);optimizeSculpt(root);
  return {root,torso,leftArm,rightArm,updateIdle(seconds){
    torso.position.y=Math.sin(seconds*1.7)*.021;
    head.rotation.y=Math.sin(seconds*.65)*.035;
    leftArm.rotation.z=Math.sin(seconds*1.3)*.025;rightArm.rotation.z=-Math.sin(seconds*1.3)*.025;
  }};
}
