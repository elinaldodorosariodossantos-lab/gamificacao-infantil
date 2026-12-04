export type ShapesCharacterId='ninja'|'menina'|'menino'|'princesa'|'huck';
export const shapesCharacters=Object.freeze([
 {id:'ninja',name:'Ninja',color:'#2469af',outfit:'#14223d',pants:'#182640',skin:'#e8ae7a',hair:'#27314c',accent:'#f34c55'},
 {id:'menina',name:'Menina',color:'#e95f9b',outfit:'#ef549b',pants:'#c63b81',skin:'#f2b286',hair:'#573322',accent:'#59e0d7'},
 {id:'menino',name:'Menino',color:'#168adf',outfit:'#008be9',pants:'#145b9d',skin:'#f0ad78',hair:'#64321d',accent:'#ffd15e'},
 {id:'princesa',name:'Princesa',color:'#9c64db',outfit:'#f66cbb',pants:'#aa5fbd',skin:'#e7b18c',hair:'#53352a',accent:'#ffd66c'},
 {id:'huck',name:'Huck',color:'#219d96',outfit:'#179e94',pants:'#284b63',skin:'#6bbd4f',hair:'#173d41',accent:'#ffb151'},
] as const);
export class ShapesCharacterSelection {
 private selected:ShapesCharacterId='menino';
 constructor(private readonly storage:Pick<Storage,'getItem'|'setItem'>|null=null){try{this.choose(storage?.getItem('corrida-formas-character-v1')??'',false);}catch{}}
 get id():ShapesCharacterId{return this.selected;}
 choose(id:string,persist=true):boolean {if(!shapesCharacters.some(c=>c.id===id))return false;this.selected=id as ShapesCharacterId;if(persist)try{this.storage?.setItem('corrida-formas-character-v1',this.selected);}catch{}return true;}
}
