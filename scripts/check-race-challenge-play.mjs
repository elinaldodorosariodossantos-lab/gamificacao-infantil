import assert from 'node:assert/strict';
import { withBrowser } from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.goalEvents=[];window.goalHits=[];document.addEventListener('race-challenge-collection',e=>goalEvents.push({...e.detail,speed:Number(document.querySelector('.race-canvas').dataset.speed)}));document.addEventListener('race-obstacle-hit',e=>goalHits.push(e.detail));`});
 await send('Emulation.setDeviceMetricsOverride',{width:1200,height:820,deviceScaleFactor:.5,mobile:false});await send('Page.navigate',{url:origin+'/#corrida-numeros'});await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 const state=()=>evaluate(`(()=>{const c=document.querySelector('.race-canvas');return{x:+c.dataset.x,target:+c.dataset.challengeTarget,index:+c.dataset.challengeIndex,phase:c.dataset.challengePhase,speed:+c.dataset.speed,g:+c.dataset.geometries,t:+c.dataset.textures,slots:JSON.parse(c.dataset.numbers),rows:JSON.parse(c.dataset.obstacles),events:goalEvents};})()`);
 let mobile=false,held=0;
 const input=async direction=>{
  if(held===direction)return;
  if(held){if(mobile)await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await send('Input.dispatchKeyEvent',{type:'keyUp',code:held>0?'ArrowRight':'ArrowLeft',key:held>0?'ArrowRight':'ArrowLeft'});}
  held=direction;if(!held)return;
  if(mobile){const p=await evaluate(`(()=>{const r=document.querySelectorAll('[data-race-direction]')[${held>0?1:0}].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:1}]});}
  else await send('Input.dispatchKeyEvent',{type:'keyDown',code:held>0?'ArrowRight':'ArrowLeft',key:held>0?'ArrowRight':'ArrowLeft'});
 };
 const drive=async(verdict,index)=>{
  const first=await state(),start=first.events.length,until=Date.now()+90000;
  while(Date.now()<until){
   const s=await state(),found=s.events.slice(start).find(e=>e.verdict===verdict&&(index===undefined||e.index===index));if(found){await input(0);return found;}
   let slot=s.slots.filter(n=>!n.collected&&n.distance>0&&(verdict==='correct'?n.value===s.target:n.value!==s.target)).sort((a,b)=>a.distance-b.distance)[0];
   const row=s.rows.filter(r=>!r.passed&&r.distance> -6).sort((a,b)=>a.distance-b.distance)[0];
   let lane=slot?.lane??0;
   if(verdict==='wrong'){
    const goal=s.slots.filter(n=>!n.collected&&n.value===s.target&&n.distance> -5&&n.distance<35).sort((a,b)=>a.distance-b.distance)[0];
    if(goal&&goal.lane===lane){const alternatives=[-1,0,1].filter(l=>l!==goal.lane&&(!row||row.distance>60||!row.lanes.includes(l)));if(alternatives.length)lane=alternatives.sort((a,b)=>Math.abs(a*3.8-s.x)-Math.abs(b*3.8-s.x))[0];}
   }
   if(row&&row.distance<85&&(!slot||row.distance<slot.distance)&&row.lanes.includes(lane)){const free=[-1,0,1].filter(l=>!row.lanes.includes(l));lane=free.sort((a,b)=>Math.abs(a*3.8-s.x)-Math.abs(b*3.8-s.x))[0];}
   const delta=lane*3.8-s.x;await input(Math.abs(delta)>.2?Math.sign(delta):0);await new Promise(r=>setTimeout(r,60));
  }
  throw Error('Could not reach '+verdict+' through real controls.');
 };
 const initial=await state();assert.ok(initial.target>=1&&initial.target<=10);
 await waitFor('JSON.parse(document.querySelector(".race-canvas").dataset.numbers).some(n=>!n.collected&&n.value===Number(document.querySelector(".race-canvas").dataset.challengeTarget)&&n.distance>6)');
 const wrong=await drive('wrong');let s=await state();assert.equal(s.target,wrong.target);assert.equal(s.index,wrong.index);assert.equal(s.phase,'active');assert.equal(wrong.speedBefore,wrong.speedAfter,'A distractor cannot penalize speed.');
 assert.equal(await evaluate('document.querySelector("[data-number-message]").dataset.result'),'wrong');assert.ok((await evaluate('document.querySelector("[data-number-message]").textContent')).includes('Tente novamente'));
 await screenshot('corrida-desafio-distrator.png');console.log('PASSOU: distrator real, alvo/indice mantidos, feedback encorajador e corrida ativa.');
 const correct=await drive('correct',wrong.index);s=await state();assert.equal(correct.value,correct.target);assert.equal(s.index,correct.index);assert.equal(s.target,correct.target);assert.equal(s.phase,'success');
 assert.equal(await evaluate('document.querySelector(".race-challenge").dataset.result'),'correct');
 assert.ok((await evaluate('document.querySelector("[data-number-message]").textContent')).includes('Muito bem'));
 const beforeX=s.x,direction=beforeX>0?-1:1;await input(direction);await waitFor('Math.abs(Number(document.querySelector(".race-canvas").dataset.x)-('+beforeX+'))>.15');await input(0);
 await screenshot('corrida-desafio-acerto.png');
 await waitFor('Number(document.querySelector(".race-canvas").dataset.challengeIndex)==='+String(correct.index+1)+'&&document.querySelector(".race-canvas").dataset.challengePhase==="active"');s=await state();assert.notEqual(s.target,correct.target);
 console.log('PASSOU: alvo correto, sucesso antes do proximo desafio, sequencia sem repetir e controles durante feedback.');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:.5,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});mobile=true;
 const current=(await state()).index;const touch=await drive('correct',current);assert.equal(touch.value,touch.target);await screenshot('corrida-desafio-celular.png');
 console.log('PASSOU: desafio concluido com botoes de toque.');
 for(const [width,height]of [[1440,900],[768,1024],[390,844],[360,740],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.5,mobile:width<800});await new Promise(r=>setTimeout(r,150));
  const layout=await evaluate(`(()=>{const c=document.querySelector('.race-canvas'),panels=[...document.querySelectorAll('.race-challenge,.race-collection')].map(el=>el.getBoundingClientRect()),points=JSON.parse(c.dataset.carBounds),car={left:Math.min(...points.map(p=>(p.x+1)*innerWidth/2)),right:Math.max(...points.map(p=>(p.x+1)*innerWidth/2)),top:Math.min(...points.map(p=>(1-p.y)*innerHeight/2)),bottom:Math.max(...points.map(p=>(1-p.y)*innerHeight/2))},overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;return{inside:panels.every(p=>p.left>=0&&p.right<=innerWidth&&p.top>=0&&p.bottom<=innerHeight),overlap:overlap(panels[0],panels[1])||panels.some(p=>overlap(p,car)),calls:+c.dataset.calls,triangles:+c.dataset.triangles,g:+c.dataset.geometries,t:+c.dataset.textures,overflow:document.documentElement.scrollWidth>innerWidth};})()`);
  assert.equal(layout.inside,true);assert.equal(layout.overlap,false);assert.equal(layout.overflow,false);assert.ok(layout.calls<150&&layout.triangles<200000);assert.equal(layout.g,initial.g);assert.equal(layout.t,initial.t);
  console.log(width+'x'+height+': paineis/carros enquadrados; '+layout.calls+' calls; '+layout.g+' geometrias constantes.');
 }
 const events=await evaluate('goalEvents');assert.equal(new Set(events.map(e=>e.id+":"+e.generation)).size,events.length);
 await evaluate('window.retiredGoal=document.querySelector(".race-canvas");document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');const frames=await evaluate('retiredGoal.dataset.frames');await new Promise(r=>setTimeout(r,150));assert.equal(await evaluate('retiredGoal.dataset.frames'),frames);
 assert.deepEqual(errors,[]);console.log('PASSOU: desafios corretos/distratores, espera, sequencia, nao duplicacao, cinco telas, memoria constante, descarte e console limpo.');
});
