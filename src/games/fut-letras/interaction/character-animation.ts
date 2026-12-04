import { MathUtils, Vector3 } from 'three';
import { penaltySetup } from '../match-config.js';
import type { FootballCharacter } from '../three/character.js';
export class CharacterAnimation {
  constructor(private readonly model: FootballCharacter) {}
  reset(): void {
    this.model.root.position.set(...penaltySetup.character);this.model.root.rotation.set(0, Math.PI + .1, 0);
    Object.values(this.model.rig).forEach(group => { group.rotation.set(0, 0, 0); });this.model.rig.torso.position.y = 0;
  }
  prepare(time: number): void {
    const p = Math.min(1, time / .42), rig = this.model.rig;
    this.model.root.position.lerpVectors(new Vector3(...penaltySetup.character), new Vector3(-.55, 0, -15.05), p);
    rig.leftLeg.rotation.x = Math.sin(p * Math.PI * 3) * .35;
    rig.rightLeg.rotation.x = Math.sin(p * Math.PI * 3 + Math.PI) * .35 + Math.max(0, p - .7) * 2;
    if(time>=.3)rig.rightLeg.rotation.x=MathUtils.lerp(.6,-.65,MathUtils.clamp((time-.3)/.18,0,1));
    rig.leftArm.rotation.x = -rig.leftLeg.rotation.x;rig.rightArm.rotation.x = -rig.rightLeg.rotation.x * .5;
  }
  kick(seconds: number): void {
    const p = Math.min(1, seconds / .24);
    this.model.rig.rightLeg.rotation.x = MathUtils.lerp(-.65, -1.05, Math.sin(p * Math.PI / 2));
    this.model.rig.torso.rotation.x = .12;this.model.rig.leftArm.rotation.z = -.3;this.model.rig.rightArm.rotation.z = .3;
  }
  celebrate(seconds: number, reduced: boolean): void {
    const rig = this.model.rig;
    rig.leftArm.rotation.z = -2.3;rig.rightArm.rotation.z = 2.3;
    if (!reduced) { this.model.root.position.y = Math.abs(Math.sin(seconds * 6)) * .3;rig.head.rotation.y = Math.sin(seconds * 5) * .15; }
  }
  recover(dt:number):void {
    const weight=1-Math.exp(-dt*5);
    this.model.root.position.lerp(new Vector3(...penaltySetup.character),weight);
    for(const part of Object.values(this.model.rig)) {part.rotation.x*=1-weight;part.rotation.z*=1-weight;}
  }
}
