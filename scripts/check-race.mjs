import assert from 'node:assert/strict';
import {withBrowser} from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.raceDisposed=0;document.addEventListener('race-scene-disposed',()=>raceDisposed++);`});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:origin+'/#corrida-numeros'});
 await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 for(const [width,height]of [[1440,900],[390,844],[360,740],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<700});
  await new Promise(r=>setTimeout(r,400));
  const stats=await evaluate(`(()=>{const c=document.querySelector('.race-canvas');return{calls:+c.dataset.calls,triangles:+c.dataset.triangles,bounds:JSON.parse(c.dataset.carBounds),overflow:document.documentElement.scrollWidth>innerWidth,canvas:{w:c.clientWidth,h:c.clientHeight},audios:document.querySelectorAll('audio').length};})()`);
  assert.ok(stats.calls<150,JSON.stringify(stats));assert.ok(stats.triangles<200000,JSON.stringify(stats));assert.equal(stats.overflow,false);assert.equal(stats.canvas.w,width);assert.equal(stats.canvas.h,height);
  for(const p of stats.bounds){assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.95,'Car must fit inside viewport: '+JSON.stringify(p));}
  console.log(width+'x'+height+': '+stats.calls+' draw calls; '+stats.triangles+' triangles; car inside viewport.');
  if(width===1440)await screenshot('corrida-desktop.png');if(width===390)await screenshot('corrida-celular.png');if(width===844)await screenshot('corrida-paisagem.png');
 }
 const before=await evaluate('raceDisposed');
 await evaluate('document.querySelector(".race-back").click()');await waitFor('document.body.dataset.screen==="biblioteca"');
 assert.equal(await evaluate('raceDisposed'),before+1);
 await evaluate('document.querySelector("[data-game=corrida-numeros]").click()');await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 await evaluate('document.querySelector(".race-canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()');
 await waitFor('document.querySelector(".race-error").hidden===false');
 assert.equal(await evaluate('raceDisposed'),before+2);
 assert.deepEqual(errors.filter(e=>!e.includes('CONTEXT_LOST')),[]);
 console.log('PASSOU: 3D, camera, responsividade, orcamento grafico, navegacao, remontagem e perda de contexto.');
});
