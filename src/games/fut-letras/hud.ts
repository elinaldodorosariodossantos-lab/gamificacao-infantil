import {icon} from '../../../dist/src/components.js';
import type { ChallengeManager } from './domain/challenge.js';
import { levelVowels, type LevelId } from './levels.js';
import { levelRoute, futRoutes } from './navigation.js';
export interface HudActions { pause():void;resume():void;restart():void;mute():void }
export class MatchHud {
  private readonly abort = new AbortController();
  private audioMuted:boolean|null=null;
  private previousFocus: HTMLElement | null = null;
  private readonly dialog: HTMLDialogElement;
  constructor(private readonly host: HTMLElement, private readonly actions: HudActions) {
    this.dialog = host.querySelector<HTMLDialogElement>('.fl-pause-dialog')!;
    host.addEventListener('click',event=>{
      const action=(event.target as Element).closest<HTMLElement>('[data-match-action]')?.dataset.matchAction;
      if(action==='pause'){this.previousFocus=document.activeElement as HTMLElement;actions.pause();}
      if(action==='resume')actions.resume();if(action==='restart')actions.restart();if(action==='mute')actions.mute();
    },{signal:this.abort.signal});
    this.dialog.addEventListener('cancel',event=>{event.preventDefault();actions.resume();},{signal:this.abort.signal});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!this.dialog.open){event.preventDefault();this.previousFocus=document.activeElement as HTMLElement;actions.pause();}},{signal:this.abort.signal});
  }
  private text(selector:string,value:string):void {const element=this.host.querySelector(selector);if(element)element.textContent=value;}
  render(game: ChallengeManager, muted: boolean): void {
    const state=game.state, target=state.phase==='feedback' ? state.lastTarget! : game.round.vowel;
    this.host.dataset.phase=state.phase;this.host.dataset.round=String(game.roundIndex);this.host.dataset.target=target;this.host.dataset.attempts=String(game.attempts.remaining);this.host.dataset.score=String(game.score.points);
    this.text('[data-hud="vowel"]',target);this.text('[data-hud="attempts"]',`${game.attempts.remaining} / 3`);this.text('[data-hud="score"]',String(game.score.points));this.text('[data-hud="correct"]',String(game.score.correct));
    const displayedRound=game.roundIndex+(state.phase==='feedback'&&state.lastResult==='goal'?0:1);
    this.text('[data-hud="round"]',`Rodada ${Math.min(Math.max(1,displayedRound),game.rounds.length)} de ${game.rounds.length}`);
    this.text('[data-hud="feedback"]',state.message);
    const feedback=this.host.querySelector<HTMLElement>('.fl-match-feedback')!;feedback.hidden=!state.message;feedback.dataset.result=state.lastResult??'';
    this.host.querySelectorAll<HTMLElement>('[data-star]').forEach((star,i)=>star.classList.toggle('is-earned',i<game.score.stars(game.rounds.length)));
    this.host.querySelector('.fl-stars')?.setAttribute('aria-label',`${game.score.stars(game.rounds.length)} de 3 estrelas conquistadas`);
    const mute=this.host.querySelector<HTMLButtonElement>('[data-match-action="mute"]')!;mute.setAttribute('aria-pressed',String(muted));mute.setAttribute('aria-label',muted?'Ativar som':'Silenciar som');mute.title=muted?'Som desligado':'Som ligado';if(this.audioMuted!==muted){this.audioMuted=muted;mute.innerHTML=icon(muted?'mute':'sound');}
    if(state.paused&&!this.dialog.open)this.dialog.showModal();
    if(!state.paused&&this.dialog.open){this.dialog.close();this.previousFocus?.focus({preventScroll:true});}
    const hint=state.phase==='aiming'?'Solte para chutar!':'Arraste a bola até a vogal e solte para chutar.';
    this.text('[data-hud="hint"]',hint);
  }
  audioStatus(available:boolean):void {this.text('[data-hud="audio-status"]',available?'':'Toque no áudio para ouvir a missão.');}
  gameOver(game:ChallengeManager):void {
    const panel=this.host.querySelector<HTMLElement>('.fl-completion')!;panel.hidden=false;
    this.text('#fl-complete-title','Fim de jogo');
    this.text('[data-hud="completion-score"]',game.score.correct+' acertos ? '+game.score.points+' pontos');
    panel.querySelector<HTMLElement>('.fl-complete-stars')!.hidden=true;
    panel.querySelector<HTMLElement>('[data-next-level]')!.hidden=true;
    panel.querySelector<HTMLElement>('[data-play-again]')!.hidden=false;
    panel.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
  }
  reset():void {
    const panel=this.host.querySelector<HTMLElement>('.fl-completion')!;panel.hidden=true;
    this.text('#fl-complete-title','Parab?ns! N?vel conclu?do!');
    panel.querySelector<HTMLElement>('.fl-complete-stars')!.hidden=false;
    panel.querySelector<HTMLElement>('[data-next-level]')!.hidden=false;
    panel.querySelector<HTMLElement>('[data-play-again]')!.hidden=true;
  }
  complete(level:LevelId,points:number):void {
    const panel=this.host.querySelector<HTMLElement>('.fl-completion')!;panel.hidden=false;
    this.text('[data-hud="completion-score"]',`${points} pontos · ${levelVowels[level].length} vogais reconhecidas`);
    const next=panel.querySelector<HTMLAnchorElement>('[data-next-level]')!;
    next.href=level<3?levelRoute((level+1)as LevelId):futRoutes.home;
    next.textContent=level<3?`Continuar para o nível ${level+1}`:'Voltar aos níveis';
    panel.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
  }
  dispose():void {if(this.dialog.open)this.dialog.close();this.abort.abort();}
}
