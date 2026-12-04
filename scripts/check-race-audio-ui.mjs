import assert from 'node:assert/strict';
import {withBrowser} from './browser-session.mjs';
import {speechStubSource,audioSpySource} from './race-audio-test-support.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.addEventListener('unhandledrejection',e=>console.error('audio-regression',e.reason?.stack??String(e.reason)));Math.random=()=>.5;"+speechStubSource+audioSpySource+`window.liveAudioEvents=[];document.addEventListener('race-audio-event',e=>liveAudioEvents.push(e.detail.kind));`});
 await send('Emulation.setDeviceMetricsOverride',{width:1200,height:820,deviceScaleFactor:.5,mobile:false});await send('Page.navigate',{url:origin+'/#corrida-numeros/nivel-1'});await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 const audio=()=>evaluate('JSON.parse(document.querySelector(".race-page").dataset.audio)');
 const click=async selector=>{const p=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',buttons:1,clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',buttons:0,clickCount:1});};
 await new Promise(r=>setTimeout(r,150));assert.equal(await evaluate('__audioContexts.length'),0);assert.equal(await evaluate('__spoken.length'),0);
 await click('[data-audio-toggle]');assert.equal(await evaluate('document.querySelector("[data-audio-settings]").hidden'),false);await waitFor('JSON.parse(document.querySelector(".race-page").dataset.audio).context==="running"');
 await evaluate('const i=document.querySelector("[data-audio-volume=music]");i.value=35;i.dispatchEvent(new Event("input",{bubbles:true}))');assert.equal(await evaluate('__audioContexts.length'),1);
 await waitFor('JSON.parse(document.querySelector(".race-page").dataset.audio).context==="running"');
 assert.equal(await evaluate('__audioContexts.length'),1);assert.equal((await audio()).engineStarts,1);assert.equal(await evaluate('__spoken.length'),0);assert.equal(await evaluate('document.querySelector("[data-audio-volume=narration]")'),null);
 await click('[data-audio-mute]');assert.equal(await evaluate('document.querySelector("[data-audio-toggle]").classList.contains("is-muted")'),true);await waitFor('JSON.parse(document.querySelector(".race-page").dataset.audio).context==="suspended"');
 await evaluate('for(const i of document.querySelectorAll("[data-audio-volume]")){i.value=40;i.dispatchEvent(new Event("input",{bubbles:true}));}');assert.equal((await audio()).muted,true);assert.equal((await audio()).context,'suspended');
 const before=await evaluate('Number(document.querySelector(".race-canvas").dataset.x)');await evaluate('document.querySelector("[data-audio-volume=engine]").focus()');
 await send('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowRight',key:'ArrowRight',windowsVirtualKeyCode:39});await send('Input.dispatchKeyEvent',{type:'keyUp',code:'ArrowRight',key:'ArrowRight',windowsVirtualKeyCode:39});
 assert.equal(await evaluate('Number(document.querySelector(".race-canvas").dataset.x)'),before);assert.ok((await audio()).volumes.engine>.4);
 for(const [width,height]of [[1440,900],[768,1024],[390,844],[360,740],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.5,mobile:width<800});await new Promise(r=>setTimeout(r,150));
  const layout=await evaluate(`(()=>{const c=document.querySelector('.race-canvas'),r=c.getBoundingClientRect(),p=document.querySelector('[data-audio-settings]').getBoundingClientRect(),points=JSON.parse(c.dataset.carBounds),car={left:r.left+Math.min(...points.map(v=>(v.x+1)*r.width/2)),right:r.left+Math.max(...points.map(v=>(v.x+1)*r.width/2)),top:r.top+Math.min(...points.map(v=>(1-v.y)*r.height/2)),bottom:r.top+Math.max(...points.map(v=>(1-v.y)*r.height/2))},overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;return{inside:p.left>=0&&p.right<=innerWidth&&p.top>=0&&p.bottom<=innerHeight,overlap:overlap(p,car),overflow:document.documentElement.scrollWidth>innerWidth};})()`);
  assert.equal(layout.inside,true);assert.equal(layout.overlap,false,'Audio panel must not cover car or target at '+width);assert.equal(layout.overflow,false);
  console.log(width+'x'+height+': painel de audio dentro da tela, sem cobrir o carro.');if(width===1440)await screenshot('corrida-audio-desktop.png');if(width===390)await screenshot('corrida-audio-celular.png');
 }
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:.5,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});await new Promise(r=>setTimeout(r,150));
 const slider=await evaluate('(()=>{const r=document.querySelector("[data-audio-volume=music]").getBoundingClientRect();return{x:r.x+r.width*.8,y:r.y+r.height/2};})()');
 await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...slider,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal((await audio()).muted,true);assert.ok((await audio()).volumes.music>.4);
 await send('Emulation.setTouchEmulationEnabled',{enabled:false});await click('[data-audio-mute]');await waitFor('JSON.parse(document.querySelector(".race-page").dataset.audio).context==="running"');
 await click('[data-audio-close]');assert.equal(await evaluate('document.querySelector("[data-audio-settings]").hidden'),true);
 assert.equal((await audio()).engineStarts,1);assert.equal(await evaluate('__audioContexts.length'),1);assert.equal(await evaluate('__speechOverlap'),0);
 await evaluate('document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');await waitFor('__audioContexts[0].state==="closed"');
 await evaluate('document.querySelector("[data-game-id=corrida-numeros] .world-play").click()');await waitFor('Boolean(document.querySelector(".race-menu-play"))');await evaluate('document.querySelector(".race-menu-play").click()');await waitFor('Boolean(document.querySelector(".race-level-play"))');await evaluate('document.querySelector(".race-level-play").click()');await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');await waitFor('__audioContexts.length===2');assert.equal((await audio()).started,true);
 await click('[data-audio-toggle]');await click('[data-audio-start]');await waitFor('__audioContexts.length===2');await evaluate('document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');await waitFor('__audioContexts.every(c=>c.state==="closed")');
 assert.deepEqual(errors,[]);console.log('PASSOU: consentimento por botao real, controles por teclado/toque, mute global, layout, preferencias e remontagem sem audio duplicado.');
});
await withBrowser(async({send,evaluate,waitFor,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:speechStubSource+`window.AudioContext=class{constructor(){throw Error('Audio unavailable for test')}};`});
 await send('Page.navigate',{url:origin+'/#corrida-numeros/nivel-1'});await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 await evaluate('document.querySelector("[data-audio-toggle]").click();document.querySelector("[data-audio-start]").click()');
 await waitFor('JSON.parse(document.querySelector(".race-page").dataset.audio).failed');const frames=await evaluate('Number(document.querySelector(".race-canvas").dataset.frames)');await waitFor('Number(document.querySelector(".race-canvas").dataset.frames)>'+frames);
 assert.ok((await evaluate('document.querySelector("[data-audio-status]").textContent')).includes('continua'));assert.deepEqual(errors,[]);
 console.log('PASSOU: falha de audio nao impede corrida nem causa erro no console.');
});
