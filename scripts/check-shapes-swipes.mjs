import assert from 'node:assert/strict';
import {build} from 'esbuild';
const result=await build({entryPoints:['src/games/corrida-formas/interaction/swipes.ts'],bundle:true,write:false,format:'esm',platform:'node'}),{shapesSwipeAction}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
for(const [x,y,expected] of [[-80,4,'left'],[80,-2,'right'],[2,-90,'jump'],[-3,90,'slide'],[15,15,null],[60,60,null],[NaN,40,null]])assert.equal(shapesSwipeAction(x,y,200),expected);assert.equal(shapesSwipeAction(100,0,1200),'right');assert.equal(shapesSwipeAction(100,0,2000),null);assert.equal(shapesSwipeAction(100,0,-1),null);console.log('PASSOU: quatro gestos, limiar, diagonal, toque curto, tempo limite e valores invalidos.');
