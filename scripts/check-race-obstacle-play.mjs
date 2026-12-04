import assert from 'node:assert/strict';
import { withBrowser } from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.obstacleHits=[];window.obstaclePasses=[];document.addEventListener('race-obstacle-hit',e=>obstacleHits.push(e.detail));document.addEventListener('race-obstacle-pass',e=>obstaclePasses.push(e.detail));`});
 await send('Emulation.setDeviceMetricsOverride',{width:1200,height:820,deviceScaleFactor:.5,mobile:false});
 await send('Page.navigate',{url:origin+'/#corrida-numeros'});await waitFor('document.querySelector(".race-canvas")?.dataset.renderer==="three"');await waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');
 const state=()=>evaluate(`(()=>{const c=document.querySelector('.race-canvas');return{x:+c.dataset.x,speed:+c.dataset.speed,rows:JSON.parse(c.dataset.obstacles),g:+c.dataset.geometries,t:+c.dataset.textures,calls:+c.dataset.calls,triangles:+c.dataset.triangles};})()`);
 const initial=await state(),first=initial.rows.slice().sort((a,b)=>a.distance-b.distance)[0];
 assert.equal(first.kinds[0],'cone');assert.ok(first.distance>30,'The first obstacle must give ample warning.');
 const key=(type,code)=>send('Input.dispatchKeyEvent',{type,code,key:code,windowsVirtualKeyCode:code==='ArrowRight'?39:37});
 const moveTo=async target=>{const before=await state();if(Math.abs(before.x-target)<.25)return;const code=target>before.x?'ArrowRight':'ArrowLeft';await key('keyDown',code);await waitFor('Number(document.querySelector(".race-canvas").dataset.x)'+(target>before.x?'>=':'<=')+String(target+(target>before.x?-.15:.15)));await key('keyUp',code);};
 await moveTo([-3.8,0,3.8][first.lanes[0]+1]);
 await waitFor(`obstacleHits.some(e=>e.row===${first.id}&&e.generation===${first.generation})`,60000);
 const hit=await evaluate('obstacleHits[0]');assert.equal(hit.kind,'cone');assert.equal(await evaluate('document.querySelector("[data-race-impact]").hidden'),false);
 assert.ok((await evaluate('document.querySelector("[data-race-impact]").textContent')).includes('Ops! Desvie dos'));
 await waitFor('Number(document.querySelector(".race-canvas").dataset.speed)<'+String(hit.speed*.9));
 await screenshot('corrida-obstaculos-impacto.png');
 await waitFor(`obstaclePasses.some(e=>e.row===${first.id}&&e.generation===${first.generation})`,60000);
 assert.equal(await evaluate(`obstacleHits.filter(e=>e.row===${first.id}&&e.generation===${first.generation}).length`),1);
 console.log('PASSOU: cone atingido com teclado, mensagem, reducao suave, efeito visual e uma unica penalizacao.');
 const second=(await state()).rows.filter(row=>!row.passed&&row.distance>0).sort((a,b)=>a.distance-b.distance)[0];assert.equal(second.kinds[0],'barrier');
 await moveTo([-3.8,0,3.8][second.safeLane+1]);
 await waitFor(`obstaclePasses.some(e=>e.row===${second.id}&&e.generation===${second.generation})`,60000);
 assert.equal(await evaluate(`obstacleHits.some(e=>e.row===${second.id}&&e.generation===${second.generation})`),false);
 console.log('PASSOU: barreira desviada, sem colisao; corrida continua apos o impacto anterior.');
 const third=(await state()).rows.filter(row=>!row.passed&&row.distance>0).sort((a,b)=>a.distance-b.distance)[0];assert.equal(third.kinds[0],'block');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:.5,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});await new Promise(r=>setTimeout(r,150));
 const target=[-3.8,0,3.8][third.safeLane+1],before=await state();
 if(Math.abs(before.x-target)>.25){const direction=target>before.x?1:-1;const p=await evaluate(`(()=>{const r=document.querySelectorAll('[data-race-direction]')[${direction>0?1:0}].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:1}]});await waitFor('Number(document.querySelector(".race-canvas").dataset.x)'+(direction>0?'>=':'<=')+String(target+(direction>0?-.15:.15)));await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 await waitFor(`JSON.parse(document.querySelector('.race-canvas').dataset.obstacles).some(r=>r.id===${third.id}&&r.generation===${third.generation}&&r.distance<50)`,60000);
 await screenshot('corrida-obstaculos-celular.png');
 await waitFor(`obstaclePasses.some(e=>e.row===${third.id}&&e.generation===${third.generation})`,60000);
 assert.equal(await evaluate(`obstacleHits.some(e=>e.row===${third.id}&&e.generation===${third.generation})`),false);
 console.log('PASSOU: bloco visivel e desviado em tela movel; botoes de toque preservados.');
 for(const [width,height]of [[1440,900],[768,1024],[390,844],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.5,mobile:width<800});await new Promise(r=>setTimeout(r,100));
  const s=await state();assert.equal(s.g,initial.g);assert.equal(s.t,initial.t);assert.ok(s.calls<150);assert.ok(s.triangles<200000);
  const bounds=await evaluate('JSON.parse(document.querySelector(".race-canvas").dataset.carBounds)');for(const p of bounds)assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.95);
  console.log(width+'x'+height+': '+s.calls+' calls; '+s.triangles+' triangulos; '+s.g+' geometrias constantes.');
 }
 const hits=await evaluate('obstacleHits');assert.equal(new Set(hits.map(e=>e.row+":"+e.generation)).size,hits.length);
 await evaluate('window.oldObstaclesCanvas=document.querySelector(".race-canvas");document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');
 const frames=await evaluate('oldObstaclesCanvas.dataset.frames');await new Promise(r=>setTimeout(r,150));assert.equal(await evaluate('oldObstaclesCanvas.dataset.frames'),frames);assert.equal(await evaluate('oldObstaclesCanvas.dataset.disposed'),'true');
 assert.deepEqual(errors,[]);
 console.log('PASSOU: tres tipos reais, colisao/desvio/recuperacao, memoria estavel, quatro telas incluindo tablet, descarte e console limpo.');
});
