import assert from 'node:assert/strict';
import { withBrowser } from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.numberCollections=[];window.numberTestHits=[];document.addEventListener('race-number-collected',e=>numberCollections.push({...e.detail,speed:Number(document.querySelector('.race-canvas').dataset.speed)}));document.addEventListener('race-obstacle-hit',e=>numberTestHits.push(e.detail));`});
 await send('Emulation.setDeviceMetricsOverride',{width:1200,height:820,deviceScaleFactor:.5,mobile:false});
 await send('Page.navigate',{url:origin+'/#corrida-numeros'});await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 const state=()=>evaluate(`(()=>{const c=document.querySelector('.race-canvas');return{x:+c.dataset.x,speed:+c.dataset.speed,g:+c.dataset.geometries,t:+c.dataset.textures,slots:JSON.parse(c.dataset.numbers),rows:JSON.parse(c.dataset.obstacles),count:+c.dataset.collectionCount};})()`);
 const move=async(target,touch=false)=>{
  const before=await state();if(Math.abs(before.x-target)<.2)return;const direction=target>before.x?1:-1,code=direction>0?'ArrowRight':'ArrowLeft';
  if(touch){const p=await evaluate(`(()=>{const r=document.querySelectorAll('[data-race-direction]')[${direction>0?1:0}].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:1}]});}
  else await send('Input.dispatchKeyEvent',{type:'keyDown',code,key:code,windowsVirtualKeyCode:direction>0?39:37});
  await waitFor('Number(document.querySelector(".race-canvas").dataset.x)'+(direction>0?'>=':'<=')+String(target+(direction>0?-.15:.15)));
  if(touch)await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await send('Input.dispatchKeyEvent',{type:'keyUp',code,key:code,windowsVirtualKeyCode:direction>0?39:37});
 };
 const initial=await state(),first=initial.slots.slice().sort((a,b)=>a.distance-b.distance)[0];
 await move(first.lane*3.8);
 await waitFor(`numberCollections.some(r=>r.id===${first.id}&&r.generation===${first.generation})`,60000);
 assert.equal(await evaluate('document.querySelector("[data-last-number]").textContent'),String(first.value));
 assert.equal(await evaluate('document.querySelector("[data-number-history] li.is-latest").textContent'),String(first.value));
 assert.equal(await evaluate('document.querySelector("[data-number-message]").hidden'),false);
 assert.ok((await evaluate('document.querySelector("[data-number-message]").textContent')).includes(String(first.value)));
 assert.equal(await evaluate('numberTestHits.length'),0);assert.ok((await state()).speed>=await evaluate('numberCollections[0].speed'));
 await screenshot('corrida-coleta-desktop.png');
 await waitFor(`JSON.parse(document.querySelector('.race-canvas').dataset.numbers).every(s=>s.id!==${first.id}||s.generation!==${first.generation}||s.vanish===0)`);
 assert.equal(await evaluate(`numberCollections.filter(r=>r.id===${first.id}&&r.generation===${first.generation}).length`),1);
 console.log('PASSOU: coleta real com teclado, valor identificado, efeito/mensagem, desaparecimento, historico e velocidade preservada.');
 const second=(await state()).slots.filter(s=>!s.collected&&s.distance>0).sort((a,b)=>a.distance-b.distance)[0];
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:.5,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});await new Promise(r=>setTimeout(r,120));
 await move(second.lane*3.8,true);await waitFor(`numberCollections.some(r=>r.id===${second.id}&&r.generation===${second.generation})`,60000);
 assert.equal(await evaluate('document.querySelector("[data-last-number]").textContent'),String(second.value));
 assert.deepEqual(await evaluate('[...document.querySelectorAll("[data-number-history] li")].map(li=>Number(li.textContent))'),[first.value,second.value]);
 assert.equal(await evaluate('document.querySelectorAll("[data-number-history] .is-latest").length'),1);
 await screenshot('corrida-coleta-celular.png');
 const third=(await state()).slots.filter(s=>!s.collected&&s.distance>0).sort((a,b)=>a.distance-b.distance)[0];
 const row=(await state()).rows.filter(r=>!r.passed&&r.distance>0).sort((a,b)=>a.distance-b.distance)[0];
 const alternatives=[-1,0,1].filter(lane=>lane!==third.lane&&!row.lanes.includes(lane));const alternative=alternatives[0]??[-1,0,1].find(lane=>lane!==third.lane);
 await move(alternative*3.8,true);
 await waitFor(`JSON.parse(document.querySelector('.race-canvas').dataset.numbers).every(s=>s.id!==${third.id}||s.generation!==${third.generation}||s.distance< -5)`,60000);
 assert.equal(await evaluate(`numberCollections.some(r=>r.id===${third.id}&&r.generation===${third.generation})`),false);
 console.log('PASSOU: coleta por toque, ultimo numero/historico corretos e passagem em outra faixa sem coleta indevida.');
 for(const [width,height]of [[1440,900],[768,1024],[390,844],[360,740],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.5,mobile:width<800});await new Promise(r=>setTimeout(r,130));
  const s=await state();assert.equal(s.g,initial.g);assert.equal(s.t,initial.t);
  const layout=await evaluate(`(()=>{const c=document.querySelector('.race-canvas'),p=document.querySelector('.race-collection').getBoundingClientRect(),points=JSON.parse(c.dataset.carBounds),car={left:Math.min(...points.map(q=>(q.x+1)*innerWidth/2)),right:Math.max(...points.map(q=>(q.x+1)*innerWidth/2)),top:Math.min(...points.map(q=>(1-q.y)*innerHeight/2)),bottom:Math.max(...points.map(q=>(1-q.y)*innerHeight/2))};return{calls:+c.dataset.calls,triangles:+c.dataset.triangles,overflow:document.documentElement.scrollWidth>innerWidth,inside:p.left>=0&&p.right<=innerWidth&&p.top>=0&&p.bottom<=innerHeight,overlap:p.left<car.right&&p.right>car.left&&p.top<car.bottom&&p.bottom>car.top};})()`);
  assert.ok(layout.calls<150&&layout.triangles<200000);assert.equal(layout.overflow,false);assert.equal(layout.inside,true);assert.equal(layout.overlap,false);
  console.log(width+'x'+height+': '+layout.calls+' calls; '+layout.triangles+' triangulos; '+s.g+' geometrias estaveis.');
 }
 const records=await evaluate('numberCollections');assert.equal(new Set(records.map(r=>r.id+":"+r.generation)).size,records.length);
 await evaluate('window.lastNumbersCanvas=document.querySelector(".race-canvas");document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');
 const old=await evaluate('lastNumbersCanvas.dataset.frames');await new Promise(r=>setTimeout(r,150));assert.equal(await evaluate('lastNumbersCanvas.dataset.frames'),old);assert.equal(await evaluate('lastNumbersCanvas.dataset.disposed'),'true');
 assert.deepEqual(errors,[]);
 console.log('PASSOU: coleta/historico/nao duplicacao, cinco telas incluindo tablet, pool e texturas estaveis, descarte e console limpo.');
});
