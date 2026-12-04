import {collectibleShapeKinds,type CollectibleShapeKind} from './collectible-data.js';
/** One pictured target at a time; five matching pickups advance to another shape. */
export class ShapesTarget {
 readonly required=5;readonly maxMistakes=3;mistakes=0;progress=0;total=0;target:CollectibleShapeKind;private bag:CollectibleShapeKind[]=[];
 constructor(private readonly random:()=>number=Math.random){this.target=this.next();}
 private next():CollectibleShapeKind {if(!this.bag.length){this.bag=[...collectibleShapeKinds];for(let i=this.bag.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,this.random())*(i+1)));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}const next=this.bag.pop()!;if(next===this.target&&this.bag.length){const other=this.bag.pop()!;this.bag.push(next);return other;}return next;}
 get failed():boolean {return this.mistakes>=this.maxMistakes;}
 collect(kind:CollectibleShapeKind):boolean {if(this.failed)return false;if(kind!==this.target){this.mistakes++;return false;}this.total++;this.progress++;if(this.progress===this.required){this.progress=0;this.target=this.next();}return true;}
}
