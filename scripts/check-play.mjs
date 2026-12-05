import assert from 'node:assert/strict';
import { withBrowser } from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`navigator.vibrate=()=>false;window.__ready=[];window.__shots=[];window.__spoken=[];window.__prompts=[];const originalMediaPlay=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this.src.includes('/som/vogais/'))window.__prompts.push(this.src.split('?')[0]);return originalMediaPlay.call(this);};document.addEventListener('fut-scene-ready',e=>window.__ready.push(e.detail));document.addEventListener('fut-shot-event',e=>window.__shots.push(e.detail));window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};const speech=new EventTarget();speech.getVoices=()=>[{lang:'pt-BR',name:'Voz de teste'}];speech.cancel=()=>{};speech.speak=u=>{window.__spoken.push({text:u.text,lang:u.lang});u.onstart?.();queueMicrotask(()=>u.onend?.())};Object.defineProperty(window,'speechSynthesis',{value:speech,configurable:true});`});
  await send('Emulation.setDeviceMetricsOverride',{width:1000,height:760,deviceScaleFactor:.5,mobile:false});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await send('Page.navigate',{url:`${origin}/#fut-letras/nivel-1`});
  const ready=()=>waitFor(`document.querySelector('.fl-match')?.dataset.phase==='ready'&&document.querySelector('canvas')?.dataset.renderer==='three'`);
  await ready();
  assert.equal(await evaluate('document.querySelector(".fl-match").dataset.target'),'A');
  assert.ok((await evaluate('window.__prompts.at(-1)')).endsWith('/a.wav'));
  await evaluate('document.querySelector("[data-match-action=mute]").click()');assert.equal(await evaluate('document.querySelector("[data-match-action=mute]").getAttribute("aria-pressed")'),'true');await evaluate('document.querySelector("[data-match-action=mute]").click()');assert.ok((await evaluate('window.__prompts.at(-1)')).endsWith('/a.wav'));
  await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');
  assert.equal(await evaluate('document.querySelector(".fl-pause-dialog").open'),true);
  await evaluate('document.querySelector("[data-match-action=resume]").click()');
  assert.equal(await evaluate('document.querySelector(".fl-pause-dialog").open'),false);
  await evaluate('document.fonts.ready');await screenshot('fut-interacao-inicial.png');
  const point=async vowel=>evaluate(`(()=>{const scene=window.__ready.at(-1),c=document.querySelector('canvas'),r=c.getBoundingClientRect();${vowel==='MISS'?'return{x:r.right-8,y:r.top+80};':`const p=${vowel?`scene.targets.find(t=>t.vowel===${JSON.stringify(vowel)}).point`:'scene.points.ball'};return{x:r.left+(p.x+1)*r.width/2,y:r.top+(1-p.y)*r.height/2};`}})()`);
  const drag=async(vowel,touch=false,duplicate=false)=>{
    await ready();const from=await point(),to=await point(vowel),before=await evaluate('window.__shots.length');
    if(touch)await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...from,id:1}]});
    else{await send('Input.dispatchMouseEvent',{type:'mouseMoved',...from});await send('Input.dispatchMouseEvent',{type:'mousePressed',...from,button:'left',buttons:1,clickCount:1});}
    assert.equal(await evaluate('document.querySelector(".fl-match").dataset.phase'),'aiming','É necessário tocar a bola para mirar.');
    for(let i=1;i<=8;i++){const p={x:from.x+(to.x-from.x)*i/8,y:from.y+(to.y-from.y)*i/8};await send(touch?'Input.dispatchTouchEvent':'Input.dispatchMouseEvent',touch?{type:'touchMove',touchPoints:[{...p,id:1}]}:{type:'mouseMoved',...p,button:'left',buttons:1});}
    if(before===0)await screenshot('fut-interacao-mira.png');
    await send(touch?'Input.dispatchTouchEvent':'Input.dispatchMouseEvent',touch?{type:'touchEnd',touchPoints:[]}:{type:'mouseReleased',...to,button:'left',buttons:0,clickCount:1});
    if(duplicate){await send('Input.dispatchMouseEvent',{type:'mousePressed',...from,button:'left',buttons:1,clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...from,button:'left',buttons:0,clickCount:1});}
    if(duplicate){
      await waitFor(`document.querySelector('.fl-match').dataset.phase==='flying'`);
      await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');
      const frozen=await evaluate('window.__shots.length');await new Promise(resolve=>setTimeout(resolve,600));
      assert.equal(await evaluate('window.__shots.length'),frozen,'Pausa deve interromper a física.');
      assert.equal(await evaluate('document.querySelector(".fl-match").dataset.phase'),'flying');
      await evaluate('document.querySelector("[data-match-action=resume]").click()');
    }
    await waitFor(`window.__shots.slice(${before}).some(e=>['goal','saved','post','miss'].includes(e.type))`);
    const events=await evaluate(`window.__shots.slice(${before})`);
    assert.equal(events.filter(event=>event.type==='launch').length,1,'Cobrança deve ser executada uma única vez.');
    return events;
  };
  const ballPoint=await point();await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...ballPoint,id:1}]});
  await send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  assert.equal(await evaluate('document.querySelector(".fl-match").dataset.phase'),'ready');
  assert.equal(await evaluate('document.querySelector(".fl-match").dataset.attempts'),'3');
  await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  for(const wrong of await evaluate("window.__ready.at(-1).targets.filter(t=>t.vowel!=='A').map(t=>t.vowel)")){
    const events=await drag(wrong);assert.equal(events.at(-1).type,'saved',`A vogal incorreta ${wrong} deve provocar defesa, inclusive em cobranças baixas.`);
    assert.ok(events.some(event=>event.type==='target-hit'&&event.vowel===wrong));await ready();
    await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');await evaluate('document.querySelector("[data-match-action=restart]").click()');await ready();
  }
  const missed=await drag('MISS');assert.equal(missed.at(-1).type,'miss');
  await ready();assert.equal(await evaluate('document.querySelector(".fl-match").dataset.score'),'0');
  await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');await evaluate('document.querySelector("[data-match-action=restart]").click()');await ready();
  assert.equal(await evaluate('document.querySelector(".fl-match").dataset.attempts'),'3');
  for(let error=0;error<3;error++){
    const wrong=await evaluate("window.__ready.at(-1).targets.find(t=>t.vowel!=='A').vowel");const events=await drag(wrong,false,error===0);console.log(`Defesa confirmada: ${wrong}; ${events.at(-1).attempts} tentativas restantes.`);
    assert.equal(events.at(-1).type,'saved');assert.ok(events.some(event=>event.type==='target-hit'&&event.vowel===wrong));
    assert.equal(await evaluate('document.querySelector(".fl-match").dataset.attempts'),String(2-error));
    if(error<2){await ready();assert.equal(await evaluate('document.querySelector(".fl-match").dataset.target'),'A');}
  }
  await waitFor(`document.querySelector('.fl-match')?.dataset.phase==='exhausted'`);
  assert.equal(await evaluate('document.querySelector("#fl-complete-title").textContent'),'Fim de jogo');
  assert.equal(await evaluate('document.querySelector("[data-hud=correct]").textContent'),'0');
  assert.equal(await evaluate('document.querySelector("[data-hud=score]").textContent'),'0');
  assert.equal(await evaluate('document.querySelector("[data-play-again]").hidden'),false);
  await evaluate('document.querySelector("[data-play-again]").click()');await ready();
  assert.equal(await evaluate('document.querySelector(".fl-match").dataset.attempts'),'3');
  for(const level of [1,2,3]){
    if(level===2){await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:.5,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});}
    if(level===3){await send('Emulation.setTouchEmulationEnabled',{enabled:false});await send('Emulation.setDeviceMetricsOverride',{width:1000,height:760,deviceScaleFactor:.5,mobile:false});}
    await new Promise(resolve=>setTimeout(resolve,180));
    if(level===2){await ready();await screenshot('fut-interacao-celular.png');}
    const expected=level===1?['A','E']:level===2?['I','O','U']:['A','E','I','O','U'];
    for(let round=0;round<expected.length;round++){
      await ready();const vowel=await evaluate('document.querySelector(".fl-match").dataset.target');
      assert.ok((await evaluate('window.__prompts.at(-1)')).endsWith('/'+vowel.toLowerCase()+'.wav'));
      assert.equal(vowel,expected[round]);
      const events=await drag(vowel,level===2);console.log(`Nível ${level}, rodada ${round+1}: ${vowel} — ${events.at(-1).type}, ${events.at(-1).score} pontos.`);
      assert.equal(events.at(-1).type,'goal',`Vogal ${vowel} correta deve resultar em gol.`);
      assert.ok(events.some(event=>event.type==='target-hit'&&event.vowel===vowel));
      assert.equal(await evaluate('document.querySelector(".fl-match").dataset.score'),String((round+1)*10));
      if(level===1&&round===0)await screenshot('fut-interacao-gol.png');
      if(round<expected.length-1)await ready();else await waitFor(`document.querySelector('.fl-match')?.dataset.phase==='complete'`);
    }
    assert.equal(await evaluate('document.querySelectorAll("[data-star].is-earned").length'),3);
    assert.equal(await evaluate('document.querySelector(".fl-completion").hidden'),false);
    assert.ok(await evaluate(`JSON.parse(localStorage.getItem('fut-letras.progress.v1')).completedLevels.includes(${level})`));
    if(level<3)await evaluate('document.querySelector("[data-next-level]").click()');
  }
  await screenshot('fut-interacao-conclusao.png');
  await evaluate(`location.hash='#fut-letras'`);await waitFor('Boolean(document.querySelector(".fl-selection"))');
  assert.equal(await evaluate('document.querySelectorAll(".fl-level a").length'),3);
  await send('Page.reload');await waitFor('document.querySelectorAll(".fl-level a").length===3');
  assert.deepEqual(errors,[]);
  console.log('PASSOU: mouse e toque, terceiro erro retorna ao início, nova partida com três tentativas, narração, 10 gols, três níveis, pontuação, persistência e bloqueio de chutes simultâneos.');
});
