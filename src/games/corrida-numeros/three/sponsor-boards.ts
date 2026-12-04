import {Group,MeshBasicMaterial,Vector3} from 'three';
import {trackPath} from './track.js';
import {box,paint} from './model.js';
import {billboardTexture} from './circuit-surfaces.js';
/** Fixed, reusable sponsor boards along both sides of the closed circuit. */
export function addSponsorBoards(root:Group):void {
 const metal=paint('#416779',.35,.5),face=new MeshBasicMaterial({map:billboardTexture(),toneMapped:false}),point=new Vector3(),direction=new Vector3();
 for(let i=0;i<12;i++){const t=(i+.55)/12,side=i%2?1:-1;trackPath.getPointAt(t,point);trackPath.getTangentAt(t,direction);const board=new Group();board.name='flitec-track-board';board.position.set(point.x-direction.z*side*12.8,0,point.z+direction.x*side*12.8);board.rotation.y=Math.atan2(-direction.x*.85+direction.z*side*.35,-direction.z*.85-direction.x*side*.35);for(const dx of [-2.1,2.1])box(board,[.15,3.4,.18],[dx,1.7,0],metal);box(board,[6.6,3.1,.25],[0,3.6,0],metal,.07);box(board,[6.35,2.9,.025],[0,3.6,.15],face);root.add(board);}
 root.userData.sponsorBoards=12;root.userData.sponsorBrand='FLITEC';
}
