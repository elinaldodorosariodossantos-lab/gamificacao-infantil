/** Continuous contact between a relative motion segment and an expanded box. */
export function sweptContact(fromX:number,toX:number,fromDistance:number,toDistance:number,centerX:number,halfWidth:number,halfLength:number):boolean {
 let enter=0,exit=1;
 for(const [origin,delta,half]of [[fromX-centerX,toX-fromX,halfWidth],[fromDistance,toDistance-fromDistance,halfLength]]){
  if(Math.abs(delta)<1e-10){if(Math.abs(origin)>half)return false;continue;}
  let a=(-half-origin)/delta,b=(half-origin)/delta;if(a>b)[a,b]=[b,a];enter=Math.max(enter,a);exit=Math.min(exit,b);if(enter>exit)return false;
 }
 return exit>=0&&enter<=1;
}
