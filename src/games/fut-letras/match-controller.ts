import { Group, LineSegments, Vector3, type PerspectiveCamera } from 'three';
import type { LevelId, Vowel } from './levels.js';
import { ChallengeManager } from './domain/challenge.js';
import type { ShotResult } from './domain/game-state.js';
import type { LevelProgression } from './domain/progression.js';
import { penaltySetup } from './match-config.js';
import { MatchHud } from './hud.js';
import { AudioController, type AudioPreferences } from './interaction/audio-controller.js';
import { BALL_RADIUS, flightPoint, flightVelocity, timeAtZ, type Flight } from './interaction/ball-movement.js';
import { firstTarget, frameCollision } from './interaction/target-collision.js';
import { ShotController } from './interaction/shot-controller.js';
import { GoalkeeperController } from './interaction/goalkeeper-controller.js';
import { CharacterAnimation } from './interaction/character-animation.js';
import { MatchEffects } from './interaction/effects.js';
import type { FootballCharacter } from './three/character.js';
import type { GoalkeeperModel } from './three/goalkeeper.js';
import type { VowelTargetModel, VowelTargetsModel } from './three/targets.js';

export interface MatchOptions {
  canvas: HTMLCanvasElement;camera: PerspectiveCamera;ball: Group;keeper: GoalkeeperModel;character: FootballCharacter;
  targets: VowelTargetsModel;goal: Group;stadium: Group;level: LevelId;progression?: LevelProgression;audioPreferences?:AudioPreferences;wake():void;layoutChanged?():void;
}
export class MatchController {
  readonly game: ChallengeManager;
  readonly root = new Group();
  private readonly shot: ShotController;
  private readonly keeper: GoalkeeperController;
  private readonly character: CharacterAnimation;
  private readonly audio: AudioController;
  private readonly hud: MatchHud;
  private readonly effects: MatchEffects;
  private flight: Flight | null = null;
  private flightTime = 0;
  private prepareTime = 0;
  private feedbackTime = 0;
  private clock = 0;
  private activeId = 0;
  private hit: VowelTargetModel | null = null;
  private rebound = false;
  private disposed = false;
  private heardWhistle = false;
  private reactionStarted = false;
  constructor(private readonly options: MatchOptions) {
    this.root.name = 'match-controls';this.game = new ChallengeManager(options.level);
    this.keeper = new GoalkeeperController(options.keeper);this.character = new CharacterAnimation(options.character);
    const host = options.canvas.closest<HTMLElement>('.fl-match')!;
    this.hud = new MatchHud(host, {
      pause:()=>this.pause(),resume:()=>this.resume(),restart:()=>this.restart(),
      mute:()=>{this.audio.toggle();if(!this.audio.muted&&!this.game.state.paused&&['ready','aiming'].includes(this.game.state.phase))this.audio.speak(this.mission());this.render();},
    });
    this.audio = new AudioController(available=>this.hud.audioStatus(available),options.audioPreferences,()=>!this.disposed&&!this.game.state.paused&&['flying','feedback'].includes(this.game.state.phase));
    this.effects = new MatchEffects(options.goal.getObjectByName('goal-net') as LineSegments | undefined,options.stadium);
    this.shot = new ShotController(options.canvas,options.camera,options.ball,{
      canAim:()=>this.game.state.phase==='ready'&&!this.game.state.paused,
      begin:()=>{const result=this.game.beginAim();this.render();return result;},
      cancel:()=>{this.game.cancelAim();this.render();},shoot:flight=>this.prepare(flight),wake:options.wake,
      gesture:()=>{this.audio.unlock();if(!this.heardWhistle){this.audio.effect('whistle');this.heardWhistle=true;}},
    });
    this.root.add(this.shot.root,this.effects.root);this.resetModels();this.render();
    this.audio.speak(this.mission());
  }
  private mission():string {return `Acerte a vogal ${this.game.state.phase==='feedback'?(this.game.state.lastTarget??this.game.round.vowel):this.game.round.vowel}!`;}
  private render():void {this.hud.render(this.game,this.audio.muted);this.shot?.setReady(this.game.state.phase==='ready'||this.game.state.phase==='aiming');}
  private resetModels():void {
    this.audio.stop();
    this.flight=null;this.hit=null;this.rebound=false;this.flightTime=0;this.prepareTime=0;
    this.options.ball.position.set(...penaltySetup.ball);this.options.ball.scale.setScalar(.72);this.options.ball.rotation.set(.15,.24,-.12);
    this.character.reset();this.keeper.reset();
    for(const target of this.options.targets.targets){
      const config=this.game.round.layout.find(item=>item.vowel===target.config.vowel);
      target.root.visible=Boolean(config);target.feedback('idle');if(config){target.root.position.set(...config.position);target.collider.center.copy(target.root.position);}
    }
    this.options.layoutChanged?.();
  }
  private prepare(flight:Flight):void {
    const id=this.game.beginShot();if(id===null)return;
    this.reactionStarted=false;this.activeId=id;this.flight=flight;this.prepareTime=0;this.hit=null;this.rebound=false;this.render();this.options.wake();
  }
  private launch():void {
    if(!this.flight)return;this.game.fly();this.flightTime=0;
    let predicted:VowelTargetModel|null=null,previous=this.flight.start;
    for(let i=1;i<=64&&!predicted;i++){
      const point=flightPoint(this.flight,this.flight.duration*i/64);
      predicted=firstTarget(previous,point,this.options.targets.targets);previous=point;
    }
    const intercept=flightPoint(this.flight,timeAtZ(this.flight,-26.5));
    this.keeper.plan(intercept,predicted?.config.vowel===this.game.round.vowel);
    this.audio.effect('kick');this.render();this.event('launch');
  }
  private event(type:string,vowel?:Vowel):void {
    document.dispatchEvent(new CustomEvent('fut-shot-event',{detail:{type,id:this.activeId,vowel,position:this.options.ball.position.toArray(),phase:this.game.state.phase,attempts:this.game.attempts.remaining,score:this.game.score.points}}));
  }
  private finish(result:ShotResult):void {
    if(!this.game.resolve(this.activeId,result))return;
    this.feedbackTime=0;
    if(result==='goal'){
      this.effects.goal(this.options.ball.position);
      if(this.game.completed)this.options.progression?.complete(this.options.level);
    }
    if(!this.reactionStarted){this.audio.reaction(result==='goal',this.game.state.message);this.reactionStarted=true;}this.render();this.event(result);
  }
  private deflect(velocity:Vector3):void {
    this.flight={start:this.options.ball.position.clone(),velocity,duration:1.8};this.flightTime=0;this.rebound=true;
  }
  private moveBall(dt:number):void {
    if(!this.flight)return;
    const previous=this.options.ball.position.clone();this.flightTime+=dt;
    const next=flightPoint(this.flight,this.flightTime);
    this.options.ball.position.copy(next);this.options.ball.rotateX(-dt*8);this.options.ball.rotateZ(dt*this.flight.velocity.x*.4);
    if(!this.rebound&&this.game.state.phase==='flying') {
      if(!this.hit){
        this.hit=firstTarget(previous,next,this.options.targets.targets);
        if(this.hit){
          const correct=this.hit.config.vowel===this.game.round.vowel;
          this.hit.feedback(correct?'correct':'wrong');this.event('target-hit',this.hit.config.vowel);
          // The requested vowel is the objective: later frame/ground contact cannot undo it.
          if(correct){this.finish('goal');return;}
          this.audio.reaction(false,'Ops! Tente novamente!');this.reactionStarted=true;
        }
      }
      const post=frameCollision(previous,next);
      if(post){this.deflect(flightVelocity(this.flight,this.flightTime).reflect(post).multiplyScalar(.4));this.finish('post');return;}
      if(this.hit?.config.vowel!==this.game.round.vowel&&this.keeper.intercept(previous,next)){
        const velocity=flightVelocity(this.flight,this.flightTime);velocity.z=Math.abs(velocity.z)*.5;velocity.x*=-.3;velocity.y=2;
        this.deflect(velocity);this.finish('saved');return;
      }
      const netContact=next.z< -27.4 && next.z>-31 && Math.abs(next.x)<6.7 && next.y<6.3 && (next.z<=-29.25 || Math.abs(next.x)>=5.4 || next.y>=5.1);
      if(netContact&&next.y>=BALL_RADIUS*.5){
        const correct=this.hit?.config.vowel===this.game.round.vowel;
        const velocity=flightVelocity(this.flight,this.flightTime);
        if(Math.abs(next.x)>=5.4){velocity.x=-Math.sign(next.x)*Math.abs(velocity.x)*.25;velocity.z*=.3;this.options.ball.position.x=Math.sign(next.x)*5.4;}
        else {velocity.z=Math.abs(velocity.z)*.18;this.options.ball.position.z=-29.25;}
        velocity.y=.5;this.deflect(velocity);this.finish(correct?'goal':'miss');return;
      }
      if(next.z < -31 || Math.abs(next.x)>11 || next.y>12){this.flight=null;this.finish('miss');return;}
    }
    if(next.y<BALL_RADIUS) {
      this.options.ball.position.y=BALL_RADIUS;
      const velocity=flightVelocity(this.flight,this.flightTime);velocity.y=Math.abs(velocity.y)*.25;velocity.multiplyScalar(.75);
      if(velocity.y<.7)velocity.y=0;
      this.flight={start:this.options.ball.position.clone(),velocity,duration:2,gravity:velocity.y===0?0:undefined};this.flightTime=0;
      if(this.game.state.phase==='flying'&&this.hit?.config.vowel!==this.game.round.vowel){this.rebound=true;this.finish('miss');}
    }
    if(this.game.state.phase==='feedback'&&this.feedbackTime>1.1)this.flight=null;
  }
  update(dt:number,reduced:boolean):void {
    if(this.disposed||this.game.state.paused)return;
    this.clock+=dt;this.effects.update(dt,reduced);
    const phase=this.game.state.phase;
    if(phase==='ready'||phase==='aiming'){
      if(!reduced){this.options.character.updateIdle(this.clock);this.keeper.update(dt,this.clock);}return;
    }
    if(phase==='preparing'){
      this.prepareTime+=dt;this.character.prepare(this.prepareTime);if(this.prepareTime>=.48)this.launch();
    }else if(phase==='flying'){
      this.character.kick(this.flightTime);this.keeper.update(dt,this.clock);this.moveBall(dt);
    }else if(phase==='feedback'){
      this.feedbackTime+=dt;this.moveBall(dt);
      if(this.game.attempts.remaining===0&&this.feedbackTime>=1.6){this.game.next();this.audio.stop();this.flight=null;this.hud.gameOver(this.game);this.render();return;}
      if(this.game.state.lastResult==='goal'&&this.feedbackTime<1.2)this.character.celebrate(this.feedbackTime,reduced);
      if(this.feedbackTime>=1.2)this.character.recover(dt);
      this.keeper.recover(Math.min(1,dt*2));
      if(this.feedbackTime>=2.2&&(!this.audio.speaking||this.feedbackTime>=6)){this.game.next();if(this.game.completed){this.hud.complete(this.options.level,this.game.score.points);}else{this.resetModels();this.audio.speak(this.mission());}this.render();this.options.wake();}
    }
  }
  get needsAnimation():boolean {return !this.game.state.paused&&['preparing','flying','feedback'].includes(this.game.state.phase);}
  get paused():boolean {return this.game.state.paused;}
  pause():void {if(this.game.state.phase==='complete'||this.game.attempts.remaining===0)return;this.shot.cancel();this.game.state.paused=true;this.audio.stop();this.render();this.options.wake();}
  resume():void {this.game.state.paused=false;this.audio.unlock();this.audio.speak(this.game.state.phase==='feedback'?this.game.state.message:this.mission());this.render();this.options.wake();}
  restart():void {if(this.game.attempts.remaining===0){this.shot.cancel();this.audio.stop();this.game.restartGame();this.hud.reset();this.resetModels();this.render();this.audio.speak(this.mission());this.options.wake();return;}if(this.game.completed){this.resume();return;}this.shot.cancel();this.game.restartChallenge();this.resetModels();this.render();this.audio.speak(this.mission());this.options.wake();}
  dispose():void {this.disposed=true;this.shot.dispose();this.hud.dispose();this.audio.dispose();}
}
