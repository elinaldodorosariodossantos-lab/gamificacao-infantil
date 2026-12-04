export const collectibleShapeKinds=['circle','square','triangle','rectangle','diamond'] as const;
export type CollectibleShapeKind=typeof collectibleShapeKinds[number];
export const collectibleShapeData=Object.freeze({
 circle:{name:'Círculo',word:'círculo',color:'#ff5265',halfWidth:.55,halfHeight:.55},
 square:{name:'Quadrado',word:'quadrado',color:'#24a9f2',halfWidth:.55,halfHeight:.55},
 triangle:{name:'Triângulo',word:'triângulo',color:'#ffd12f',halfWidth:.65,halfHeight:.6},
 rectangle:{name:'Retângulo',word:'retângulo',color:'#50d49b',halfWidth:.77,halfHeight:.4},
 diamond:{name:'Losango',word:'losango',color:'#ae79f0',halfWidth:.48,halfHeight:.69},
});
