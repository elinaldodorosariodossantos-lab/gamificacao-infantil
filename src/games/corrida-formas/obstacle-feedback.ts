export class ShapesObstacleFeedback {
 private readonly message:HTMLElement;private showing=false;
 constructor(host:HTMLElement){this.message=host.querySelector<HTMLElement>('[data-shapes-impact]')!;}
 show(kind:'low'|'overhead'|'block'|'ride'):void {this.message.textContent=kind==='low'?'Ops! Pule a barreira!':kind==='overhead'?'Ops! Abaixe para passar!':'Ops! Mude de faixa!';this.message.hidden=false;this.showing=true;}
 update(remaining:number):void {if(this.showing&&remaining<=0){this.message.hidden=true;this.showing=false;}}
}
