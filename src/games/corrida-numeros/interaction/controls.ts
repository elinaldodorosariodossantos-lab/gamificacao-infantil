const directions:Record<string,number>={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
export class RaceControls {
 private readonly abort=new AbortController();
 private readonly keys=new Set<string>();
 private readonly pointers=new Map<number,{direction:number;button:HTMLButtonElement}>();
 private readonly buttons:HTMLButtonElement[];
 private disposed=false;private enabled=true;
 constructor(host:HTMLElement,private readonly wake:()=>void){
  const options={signal:this.abort.signal};
  this.buttons=[...host.querySelectorAll<HTMLButtonElement>('[data-race-direction]')];
  window.addEventListener('keydown',this.keyDown,options);window.addEventListener('keyup',this.keyUp,options);
  window.addEventListener('blur',this.reset,options);document.addEventListener('visibilitychange',this.visibility,options);
  window.addEventListener('pointerup',this.release,options);window.addEventListener('pointercancel',this.release,options);
  for(const button of this.buttons){button.addEventListener('pointerdown',this.press,options);button.addEventListener('lostpointercapture',this.release,options);button.addEventListener('contextmenu',event=>event.preventDefault(),options);}
 }
 get direction():number {
  if(!this.enabled)return 0;const values=[...this.keys].map(key=>directions[key]).concat([...this.pointers.values()].map(pointer=>pointer.direction));
  return Number(values.includes(1))-Number(values.includes(-1));
 }
 private sync():void {
  for(const button of this.buttons){const direction=Number(button.dataset.raceDirection);const active=[...this.keys].some(key=>directions[key]===direction)||[...this.pointers.values()].some(p=>p.direction===direction);button.setAttribute('aria-pressed',String(active));}
  if(!this.disposed)this.wake();
 }
 private keyDown=(event:KeyboardEvent):void=>{
  const target=event.target instanceof HTMLElement?event.target:null;
  if(!this.enabled||!(event.code in directions)||document.hidden||event.ctrlKey||event.metaKey||event.altKey||target?.isContentEditable||target?.closest('input,textarea,select'))return;
  event.preventDefault();if(this.keys.has(event.code))return;this.keys.add(event.code);this.sync();
 };
 private keyUp=(event:KeyboardEvent):void=>{if(!(event.code in directions))return;event.preventDefault();this.keys.delete(event.code);this.sync();};
 private press=(event:PointerEvent):void=>{
  if(!this.enabled||event.button!==0||document.hidden)return;event.preventDefault();const button=event.currentTarget as HTMLButtonElement;
  this.pointers.set(event.pointerId,{direction:Number(button.dataset.raceDirection),button});
  try{button.setPointerCapture(event.pointerId);}catch{/* Window pointerup also releases the control. */}this.sync();
 };
 private release=(event:PointerEvent):void=>{
  const pointer=this.pointers.get(event.pointerId);if(!pointer)return;this.pointers.delete(event.pointerId);
  if(pointer.button.hasPointerCapture(event.pointerId))pointer.button.releasePointerCapture(event.pointerId);this.sync();
 };
 setEnabled(enabled:boolean):void{this.enabled=enabled;if(!enabled)this.reset();}
 reset=():void=>{
  const pointers=[...this.pointers.entries()];this.pointers.clear();this.keys.clear();
  for(const [id,pointer]of pointers)if(pointer.button.hasPointerCapture(id))pointer.button.releasePointerCapture(id);
  this.sync();
 };
 private visibility=():void=>{if(document.hidden)this.reset();};
 dispose():void{if(this.disposed)return;this.disposed=true;this.abort.abort();this.reset();}
}
