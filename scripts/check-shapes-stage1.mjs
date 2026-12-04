import assert from 'node:assert/strict';
import {withBrowser} from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.navigate',{url:origin+'/#biblioteca'});await waitFor(`document.querySelector('[data-game="corrida-formas"]')`);
 assert.equal(await evaluate(`!!document.querySelector('[data-game="fut-letras"]')&&!!document.querySelector('[data-game="corrida-numeros"]')&&!!document.querySelector('[data-game="caca-cores"]')`),true);
 await evaluate(`document.querySelector('[data-game="corrida-formas"]').click()`);await waitFor(`document.querySelector('.shapes-menu-play')`);await evaluate(`document.querySelector('.shapes-menu-play').click()`);await waitFor(`document.querySelector('.shapes-canvas')?.dataset.renderer==='three'`);
 for(const [width,height]of [[1440,900],[1024,768],[768,1024],[390,844],[360,740],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.75,mobile:width<600});
  await waitFor(`document.querySelector('.shapes-canvas').width>0`);
  await evaluate(`new Promise(r=>setTimeout(r,150))`);
  const state=await evaluate(`(()=>{const c=document.querySelector('.shapes-canvas'),back=document.querySelector('.shapes-back').getBoundingClientRect();return {lanes:c.dataset.lanes,player:JSON.parse(c.dataset.playerBounds),centers:JSON.parse(c.dataset.laneCenters),calls:Number(c.dataset.calls),geometries:Number(c.dataset.geometries),renders:Number(c.dataset.renders),x:c.dataset.playerX,overflow:document.documentElement.scrollWidth>innerWidth,back:{width:back.width,height:back.height},error:!document.querySelector('.shapes-error').hidden,audio:document.querySelectorAll('audio').length};})()`);
  assert.equal(state.lanes,'3');assert.equal(state.x,'0');assert.equal(state.error,false);assert.equal(state.overflow,false);assert.equal(state.audio,0);assert.ok(state.back.width>=44&&state.back.height>=44);
  assert.ok(state.player.left>0&&state.player.right<1&&state.player.top>.35&&state.player.bottom<.95,JSON.stringify({width,height,...state.player}));assert.ok(Math.abs((state.player.left+state.player.right)/2-.5)<.02);
  assert.ok(state.centers.every(p=>p.x>0&&p.x<1&&p.y>0&&p.y<1));assert.ok(state.centers[0].x<state.centers[1].x&&state.centers[1].x<state.centers[2].x);
  assert.ok(state.calls<=120&&state.geometries<=95,JSON.stringify(state));
  await screenshot(`corrida-formas-${width}x${height}.png`);
 }
 await evaluate(`window.__shapesOldCanvas=document.querySelector('.shapes-canvas');document.querySelector('.shapes-back').click()`);await waitFor(`document.querySelector('.library')`);assert.equal(await evaluate(`window.__shapesOldCanvas.dataset.disposed`),'true');
 await evaluate(`document.querySelector('[data-game="corrida-formas"]').click()`);await waitFor(`document.querySelector('.shapes-menu-play')`);await evaluate(`document.querySelector('.shapes-menu-play').click()`);await waitFor(`document.querySelector('.shapes-canvas')?.dataset.renderer==='three'`);
 const staticResult=await evaluate(`new Promise(resolve=>{const c=document.querySelector('.shapes-canvas'),before=c.dataset.renders;setTimeout(()=>resolve({before,after:c.dataset.renders,x:c.dataset.playerX}),300);})`);assert.ok(Number(staticResult.after)>Number(staticResult.before));assert.equal(staticResult.x,'0');
 await evaluate(`document.querySelector('.shapes-back').click()`);await waitFor(`document.querySelector('.library')`);
 await evaluate(`document.querySelector('[data-game="caca-cores"]').click()`);await waitFor(`document.querySelector('.game-preview')`);
 assert.deepEqual(errors,[]);console.log('PASSOU: biblioteca e retorno, tres faixas, personagem central, seis resolucoes, pista continua, pools leves, descarte/reabertura, previa anterior preservada e console sem erros.');
});
