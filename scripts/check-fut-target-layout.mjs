import assert from 'node:assert/strict';
import {withBrowser} from './browser-session.mjs';
await withBrowser(async({send,evaluate,waitFor,screenshot,origin,errors})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`navigator.vibrate=()=>false;localStorage.setItem('fut-letras.progress.v1',JSON.stringify({completedLevels:[1,2]}));window.sceneInfo=null;document.addEventListener('fut-scene-ready',e=>window.sceneInfo=e.detail);`});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 for(const level of [1,2,3]){await send('Page.navigate',{url:origin+'/#fut-letras/nivel-'+level});await waitFor(`document.querySelector('.fl-match')?.dataset.phase==='ready'&&window.sceneInfo?.mode==='match'`,90000);
 for(const [width,height]of [[1280,800],[768,1024],[390,844],[844,390]]){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:.5,mobile:width<1000});await evaluate('new Promise(r=>setTimeout(r,160))');const info=await evaluate('window.sceneInfo');assert.equal(info.targets.length,level===1?2:level===2?4:5);assert.ok(info.targets.some(t=>t.vowel=== (level===2?'I':'A')));for(const target of info.targets)for(const point of [target.left,target.right,target.top,target.bottom])assert.ok(Math.abs(point.x)<.96&&Math.abs(point.y)<.96);await screenshot('fut-alvos-nivel-'+level+'-'+width+'x'+height+'.png');}}
 assert.deepEqual(errors,[]);console.log('PASS: visible targets 2/4/5, requested vowel present, all targets framed in 12 level/viewport combinations, no console errors.');
});
