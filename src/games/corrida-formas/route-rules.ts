export const tramRide=Object.freeze({halfTrain:9,rampLength:12,halfSpan:21,height:3.56,halfWidth:1.3});
export function tramSurface(distance:number):number|null {const d=Math.abs(distance);if(d>tramRide.halfSpan)return null;return d<=tramRide.halfTrain?tramRide.height:(tramRide.halfSpan-d)/tramRide.rampLength*tramRide.height;}
