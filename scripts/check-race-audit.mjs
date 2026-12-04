import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {withBrowser} from './browser-session.mjs';
const baseline=process.argv.includes('--baseline');
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`Math.random=()=>.5;window.canvasLayoutReads=0;window.auditWarnings=[];const rect=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(...args){if(this.matches?.('.race-canvas'))canvasLayoutReads++;return rect.apply(this,args);};const warn=console.warn;console.warn=(...args)=>{auditWarnings.push(args.map(String).join(' '));warn(...args);};`});
 await send('Performance.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:.5,mobile:false});await send('Page.navigate',{url:origin+'/#corrida-numeros/nivel-1'});
 const ready=()=>waitFor('document.querySelector(".race-canvas")?.dataset.racePhase==="running"');await ready();
 const metrics=async()=>{await send('HeapProfiler.collectGarbage');const m=await send('Performance.getMetrics');return Object.fromEntries(m.metrics.filter(v=>['JSHeapUsedSize','Nodes','JSEventListeners','LayoutCount','RecalcStyleCount'].includes(v.name)).map(v=>[v.name,v.value]));};
 const before=await evaluate('({frames:+document.querySelector(".race-canvas").dataset.frames,reads:canvasLayoutReads})');
 const pacing=await evaluate(`new Promise(resolve=>{const gaps=[];let previous=performance.now();const began=previous;function frame(now){gaps.push(now-previous);previous=now;if(now-began<2200)requestAnimationFrame(frame);else{gaps.sort((a,b)=>a-b);resolve({fps:Math.round(gaps.length*1000/(now-began)*10)/10,p50:gaps[Math.floor(gaps.length*.5)],p95:gaps[Math.floor(gaps.length*.95)],samples:gaps.length});}}requestAnimationFrame(frame);})`);
 const after=await evaluate('({frames:+document.querySelector(".race-canvas").dataset.frames,reads:canvasLayoutReads,geometries:+document.querySelector(".race-canvas").dataset.geometries,textures:+document.querySelector(".race-canvas").dataset.textures})');
 const reads=after.reads-before.reads,frames=after.frames-before.frames;console.log(JSON.stringify({baseline,pacing,reads,frames}));if(!baseline)assert.ok(reads<=8,'Canvas layout must not be read on every frame.');
 const screens=[];
 for(const [width,height]of [[1440,900],[1024,768],[390,844],[360,740],[844,390]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.5,mobile:width<1100});await new Promise(r=>setTimeout(r,180));
  for(const open of [false,true]){
   await evaluate(`(()=>{const panel=document.querySelector('[data-audio-settings]');if(panel.hidden===${open})document.querySelector('[data-audio-toggle]').click();})()`);await new Promise(r=>setTimeout(r,120));
   assert.equal(await evaluate('document.querySelectorAll(".race-challenge,.race-found-panel").length'),0);
   const check=await evaluate(`(()=>{const selectors=['.race-back','.race-speed','[data-race-direction="-1"]','[data-race-direction="1"]','[data-audio-toggle]'];if(${open})selectors.push('[data-audio-settings]');const boxes=selectors.map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return{s,x:r.x,y:r.y,w:r.width,h:r.height,font:parseFloat(getComputedStyle(e).fontSize)};});const c=document.querySelector('.race-canvas');return{boxes,calls:+c.dataset.calls,triangles:+c.dataset.triangles,geometries:+c.dataset.geometries,car:JSON.parse(c.dataset.carBounds)};})()`);
   for(const r of check.boxes){assert.ok(r.x>=-1&&r.y>=-1&&r.x+r.w<=width+1&&r.y+r.h<=height+1,JSON.stringify({width,height,open,r}));if(r.s.includes('direction'))assert.ok(r.w>=44&&r.h>=44);}
   for(let i=0;i<check.boxes.length;i++)for(let j=i+1;j<check.boxes.length;j++){const a=check.boxes[i],b=check.boxes[j],overlap=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>2&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>2;assert.ok(!overlap,JSON.stringify({width,height,open,overlap:[a.s,b.s]}));}
   assert.ok(check.car.every(p=>Math.abs(p.x)<.95&&Math.abs(p.y)<.95));assert.equal(check.geometries,after.geometries);assert.ok(check.calls<180&&check.triangles<220000);screens.push({width,height,open,calls:check.calls,triangles:check.triangles});
   if(!baseline)await screenshot(`corrida-auditoria-${width}x${height}${open?'-audio':''}.png`);
  }
 }
 await evaluate('document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');const emptyStart=await metrics();const remounts=[];
 for(let i=0;i<3;i++){
  await evaluate('document.querySelector("[data-game-id=corrida-numeros] .world-play").click()');await waitFor('Boolean(document.querySelector(".race-menu-play"))');await evaluate('document.querySelector(".race-menu-play").click()');await waitFor('Boolean(document.querySelector(".race-level-play"))');await evaluate('document.querySelector(".race-level-play").click()');await ready();await evaluate('window.disposedAuditCanvas=document.querySelector(".race-canvas");document.querySelector(".race-back").click()');await waitFor('Boolean(document.querySelector(".library"))');const count=await evaluate('disposedAuditCanvas.dataset.frames');await new Promise(r=>setTimeout(r,100));assert.equal(await evaluate('disposedAuditCanvas.dataset.frames'),count);assert.equal(await evaluate('disposedAuditCanvas.dataset.disposed'),'true');await evaluate('window.disposedAuditCanvas=null');remounts.push(await metrics());
 }
 const last=remounts.at(-1);assert.ok(last.JSEventListeners<=emptyStart.JSEventListeners+15,JSON.stringify({emptyStart,last}));assert.ok(last.Nodes<=emptyStart.Nodes+250,JSON.stringify({emptyStart,last}));assert.ok(last.JSHeapUsedSize<emptyStart.JSHeapUsedSize+5*1024*1024,JSON.stringify({emptyStart,last}));assert.deepEqual(errors,[]);
 const report={baseline,pacing,canvasLayoutReads:reads,frames,geometries:after.geometries,textures:after.textures,screens,emptyStart,remounts,warnings:await evaluate('auditWarnings')};assert.deepEqual(report.warnings,[],'Unexpected warning during race lifecycle.');await writeFile(`.qa/corrida-auditoria${baseline?'-baseline':''}.json`,JSON.stringify(report,null,2));console.log('PASSOU: cinco telas incluindo tablet paisagem, paineis sem sobreposicao, botoes de 44px, recursos constantes, tres remontagens, memoria/listeners e console.');console.log(JSON.stringify({emptyStart,last,warnings:report.warnings}));
});
