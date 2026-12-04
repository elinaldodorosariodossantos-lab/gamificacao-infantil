import assert from 'node:assert/strict';
import { withBrowser } from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Emulation.setDeviceMetricsOverride',{width:1200,height:820,deviceScaleFactor:.5,mobile:false});
 await send('Page.navigate',{url:origin+'/#corrida-numeros'});
 await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 const stats=()=>evaluate(`(()=>{const c=document.querySelector('.race-canvas'),meter=document.querySelector('.race-speed');return{x:+c.dataset.x,phase:+c.dataset.trackPhase,speed:+c.dataset.speed,frames:+c.dataset.frames,geometries:+c.dataset.geometries,textures:+c.dataset.textures,calls:+c.dataset.calls,triangles:+c.dataset.triangles,wheel:+c.dataset.wheelAngle,kmh:+meter.getAttribute('aria-valuenow'),label:+document.querySelector('[data-race-speed]').textContent};})()`);
 const initial=await stats();
 await waitFor('Number(document.querySelector(".race-canvas").dataset.speed)>'+String(initial.speed+.4));
 const moving=await stats();assert.notEqual(moving.phase,initial.phase);assert.notEqual(moving.wheel,initial.wheel);assert.ok(moving.frames>initial.frames);
 assert.equal(moving.kmh,moving.label);assert.equal(moving.kmh,Math.round(moving.speed*3.6));assert.ok(moving.speed<=100/3.6);
 const firstMemory={g:moving.geometries,t:moving.textures};
 await send('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowRight',key:'ArrowRight',windowsVirtualKeyCode:39});
 await waitFor('Number(document.querySelector(".race-canvas").dataset.x)>1');
 await send('Input.dispatchKeyEvent',{type:'keyUp',code:'ArrowRight',key:'ArrowRight',windowsVirtualKeyCode:39});
 await evaluate('window.dispatchEvent(new Event("blur"))');const braking=await stats();
 await waitFor('Number(document.querySelector(".race-canvas").dataset.speed)<'+String(braking.speed*.7));
 const slowed=await stats();assert.ok(slowed.speed<braking.speed);assert.ok(slowed.frames>braking.frames);
 const phase=slowed.phase;
 await evaluate(`Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));`);
 await new Promise(r=>setTimeout(r,80));const hidden=await stats();await new Promise(r=>setTimeout(r,150));assert.equal((await stats()).frames,hidden.frames);
 await evaluate(`delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'));`);
 await waitFor('Number(document.querySelector(".race-canvas").dataset.speed)>'+String(slowed.speed+.2));
 for(const [width,height]of [[1440,900],[390,844],[360,740],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.5,mobile:width<700});await new Promise(r=>setTimeout(r,200));
  const view=await evaluate(`(()=>{const meter=document.querySelector('.race-speed').getBoundingClientRect(),car=JSON.parse(document.querySelector('.race-canvas').dataset.carBounds);return{meter:{left:meter.left,right:meter.right,top:meter.top,bottom:meter.bottom},overflow:document.documentElement.scrollWidth>innerWidth,overlap:[document.querySelector('.race-heading'),document.querySelector('.race-back')].some(el=>{const r=el.getBoundingClientRect();return r.left<meter.right&&r.right>meter.left&&r.top<meter.bottom&&r.bottom>meter.top;}),car};})()`);
  assert.ok(view.meter.left>=0&&view.meter.right<=width&&view.meter.top>=0&&view.meter.bottom<=height);assert.equal(view.overflow,false);assert.equal(view.overlap,false,'Speed indicator must not cover title or navigation.');
  for(const p of view.car)assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.95);
  const sample=await stats();assert.equal(sample.geometries,firstMemory.g);assert.equal(sample.textures,firstMemory.t);assert.ok(sample.calls<150&&sample.triangles<200000);
  console.log(width+'x'+height+': '+sample.kmh+' km/h; '+sample.calls+' calls; '+sample.geometries+' geometrias estaveis.');
  if(width===1440)await screenshot('corrida-velocidade-desktop.png');if(width===390)await screenshot('corrida-velocidade-celular.png');
 }
 const final=await stats();assert.notEqual(final.phase,phase);
 await evaluate('window.retiredRace=document.querySelector(".race-canvas");document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');
 const retired=await evaluate('retiredRace.dataset.frames');await new Promise(r=>setTimeout(r,150));assert.equal(await evaluate('retiredRace.dataset.frames'),retired);assert.equal(await evaluate('retiredRace.dataset.disposed'),'true');
 assert.deepEqual(errors,[]);
 console.log('PASSOU: rolagem, aceleracao, desaceleracao, velocimetro, foco/visibilidade, controles, memoria constante, quatro telas, descarte e console limpo.');
});
