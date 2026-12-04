import {shapeIcon} from './shape-icon.js';
import {collectibleShapeData,type CollectibleShapeKind} from './collectible-data.js';
import type {ShapeCollection} from './interaction/collectibles.js';
const check='<svg class="shapes-feedback-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="m7 16 6 6L26 8"/></svg>';
const cross='<svg class="shapes-feedback-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="m9 9 14 14m0-14L9 23"/></svg>';
const arrow='<svg class="shapes-feedback-arrow" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16h22m-8-8 8 8-8 8"/></svg>';
export class ShapesCollectionHud {
 private readonly panel:HTMLElement;private readonly message:HTMLElement;private remaining=0;
 constructor(host:HTMLElement){this.panel=host.querySelector('[data-shapes-last]')!;this.message=host.querySelector('[data-shapes-collection]')!;this.panel.hidden=true;}
 collect(record:ShapeCollection,target?:CollectibleShapeKind):void {this.panel.hidden=true;this.message.classList.toggle('is-other',Boolean(target));this.message.classList.add('shapes-picture-feedback');const description=target?`Procure o ${collectibleShapeData[target].name}!`:`Forma encontrada: ${collectibleShapeData[record.kind].word}!`;this.message.innerHTML=`<span class="shapes-sr-only">${description}</span><span class="shapes-feedback-pictures" aria-hidden="true">${shapeIcon(record.kind)}${target?cross+arrow+shapeIcon(target):check}</span>`;this.remaining=1;this.message.hidden=false;}
 update(dt:number,impact:boolean):void {this.remaining=Math.max(0,this.remaining-dt);this.message.hidden=impact||this.remaining===0;}
}
