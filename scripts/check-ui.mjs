import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';

const qa = path.resolve('.qa');
await mkdir(qa, { recursive: true });
const server = await serve(0);
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = spawn(process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--remote-debugging-port=0', '--remote-allow-origins=*', `--user-data-dir=${path.join(qa, `chrome-${Date.now()}`)}`, 'about:blank',
], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let socket;
try {
  const endpoint = await new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error('Chrome não iniciou em 20 segundos.')), 20000);
    browser.on('error', reject);
    browser.on('exit', code => reject(new Error(`Chrome encerrou: ${code}`)));
    browser.stderr.on('data', chunk => { output += chunk; const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/); if (match) { clearTimeout(timeout); resolve(match[1]); } });
  });
  const address = new URL(endpoint);
  const targets = await fetch(`http://${address.host}/json/list`).then(r => r.json());
  socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const errors = [];
  socket.onmessage = e => {
    const message = JSON.parse(e.data);
    if (message.id) { const handler = pending.get(message.id); pending.delete(message.id); message.error ? handler?.reject(new Error(message.error.message)) : handler?.resolve(message.result); }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(JSON.stringify(message.params.args));
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const next = ++id; const timer = setTimeout(()=>reject(new Error(`CDP timeout: ${method}`)),method==='Page.captureScreenshot'?45000:15000); pending.set(next, { resolve:v=>{clearTimeout(timer);resolve(v)}, reject:e=>{clearTimeout(timer);reject(e)} }); socket.send(JSON.stringify({ id: next, method, params })); });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const settle = () => new Promise(r => setTimeout(r, 150));
  const waitFor = async expression => {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`Tempo esgotado: ${expression}`);
  };
  const go = async hash => { await evaluate(`location.hash=${JSON.stringify(hash)}`); await settle(); };
  console.log('Chrome conectado.');
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__sceneReady=[];window.__sceneDisposals=[];window.__gpuDraws=0;for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const original=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...args){window.__gpuDraws++;return original.apply(this,args)}}document.addEventListener('fut-scene-ready',e=>window.__sceneReady.push(e.detail));document.addEventListener('fut-scene-disposed',e=>window.__sceneDisposals.push(e.detail));` });
  await send('Page.navigate', { url: origin });

  for (let i = 0; i < 60; i++) { if (await evaluate('Boolean(document.querySelector(".library"))')) break; await new Promise(r => setTimeout(r, 100)); }
  assert.equal(await evaluate('document.querySelectorAll(".game-card").length'), 3);
  assert.ok(await evaluate('document.title.includes("Mundo de Jogos")'));
  assert.equal(await evaluate('/Frio|Sabor|Distribuidora|Órbita/i.test(document.querySelector(".world").textContent)'), false);
  assert.equal(await evaluate('document.querySelector(".world-greeting strong").textContent'), 'Olá, Amigo!');
  assert.equal(await evaluate('document.querySelector(".world-greeting>span:last-child>span").textContent'), 'Vamos jogar?');
  assert.equal(await evaluate('document.querySelectorAll("input,form,.profile-button,.desktop-nav,.mobile-nav").length'), 0);
  assert.equal(await evaluate('document.querySelectorAll(".world-categories,[data-filter]").length'), 0);
  assert.equal(await evaluate('document.querySelectorAll(".game-card button:disabled,.world-lock-badge").length'),0);
  assert.equal(await evaluate('document.querySelector("[data-game-id=caca-cores]")'),null);
  for (const legacy of ['apresentacao','perfil','inicio','evolucao','jogo/fut-letras']) {
    await go(legacy);
    assert.equal(await evaluate('location.hash'), '#biblioteca');
    assert.equal(await evaluate('document.querySelectorAll(".game-card").length'),3);
    assert.equal(await evaluate('document.querySelectorAll("input,form").length'),0);
  }
  for (const width of [360,390,768,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<760});
    await settle();
    let sizes=await evaluate('({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})');
    assert.ok(sizes.scroll<=sizes.client+1,`Transbordamento da biblioteca: ${width}px`);
    assert.equal(await evaluate('getComputedStyle(document.querySelector(".game-grid")).gridTemplateColumns.split(" ").length'), width>=1101?3:width>=621?2:1);
    if(width===390 || width===1440) {
      await evaluate('document.fonts.ready');
      await evaluate('Promise.all([...document.images].map(image=>image.decode()))');
      await evaluate(`new Promise((resolve,reject)=>{const image=new Image;image.onload=resolve;image.onerror=reject;image.src='./assets/library/stadium-background.png'})`);
      const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
      await writeFile(path.join(qa,`mundo-de-jogos-${width}.png`),Buffer.from(screenshot.data,'base64'));
    }
  }
  // Fut-Letras: entrada por todos os pontos de acesso, rotas e cena real.
  for (const selector of ['.card-illustration', 'h2 button', '.card-link']) {
    await evaluate(`document.querySelector('.game-card ${selector}').click()`);
    await settle();
    assert.equal(await evaluate('location.hash'), '#fut-letras');
    assert.equal(await evaluate('document.querySelectorAll(".fl-level").length'), 3);
    assert.equal(await evaluate('document.querySelectorAll(".fl-level button:disabled").length'), 2);
    await evaluate('document.querySelector(".fl-back").click()');
    await settle();
  }
  await go('fut-letras');
  await waitFor(`document.querySelector('canvas')?.dataset.renderer === 'three'`);
  const rendered = await evaluate('window.__sceneReady.at(-1)');
  assert.equal(rendered.engine, 'Three.js');
  assert.equal(rendered.camera, 'PerspectiveCamera');
  assert.deepEqual(rendered.objects, ['field', 'goal', 'goalkeeper', 'ball', 'stadium']);
  assert.ok(rendered.triangles > 3000 && rendered.triangles < 100000, 'Geometria real com orçamento de polígonos.');
  assert.ok(rendered.calls < 220, `Chamadas de desenho: ${rendered.calls}`);
  console.log('Three.js:', JSON.stringify(rendered));
  await evaluate('document.querySelector(".fl-level button:disabled").click()');
  assert.equal(await evaluate('location.hash'), '#fut-letras');
  assert.equal(await evaluate(`(()=>{const a=document.querySelector('.fl-level a');a.scrollIntoView({block:'center'});const r=a.getBoundingClientRect();return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()`), true, 'O canvas não deve cobrir o cartão jogável.');
  await evaluate('document.querySelector(".fl-level a").click()');
  await settle();
  assert.equal(await evaluate('location.hash'), '#fut-letras/nivel-1');
  assert.equal(await evaluate('Boolean(document.querySelector(".fl-match"))'), true);
  await waitFor(`window.__sceneReady.at(-1)?.mode === 'match'`);
  const match = await evaluate('window.__sceneReady.at(-1)');
  assert.deepEqual(match.objects, ['field', 'goal', 'goalkeeper', 'ball', 'stadium', 'football-robot', 'vowel-targets']);
  assert.equal(match.targets.length,2);assert.ok(match.targets.some(target=>target.vowel==='A'));assert.equal(new Set(match.targets.map(target=>target.vowel)).size,2);
  assert.equal(new Set(match.targets.map(target => target.color)).size, 2);
  assert.deepEqual(match.character.rig, ['torso', 'head', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg']);
  assert.ok(match.calls < 300 && match.triangles < 100000, 'Orçamento gráfico da partida.');
  for (const target of match.targets) {
    assert.ok(target.depth > .1 && target.radius > .5);
    assert.ok(Math.abs(target.center[0]) + target.radius < 6, 'Alvo dentro das traves.');
    assert.ok(target.center[1] - target.radius > 0 && target.center[1] + target.radius < 5.7, 'Alvo entre chão e travessão.');
    assert.ok(target.center[2] > -27, 'Alvo diante da linha do gol.');
    for (const other of match.targets) if (other.vowel !== target.vowel) {
      assert.ok(Math.hypot(...target.center.map((value, index) => value - other.center[index])) > target.radius + other.radius, 'Alvos sem sobreposição.');
    }
  }
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const [width, height] of [[360,1000],[390,1000],[768,1000],[1440,1000],[844,390]]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<760});
    await settle();
    const current = await evaluate('window.__sceneReady.at(-1)');
    for (const target of current.targets) for (const point of [target.left,target.right,target.top,target.bottom]) {
      assert.ok(Math.abs(point.x)<.96 && Math.abs(point.y)<.96, `Alvo ${target.vowel} cortado em ${width}x${height}: ${JSON.stringify(point)}`);
    }
    for (const key of ['top','bottom','left','right']) {
      const point = current.character[key];
      assert.ok(Math.abs(point.x)<.96 && Math.abs(point.y)<.96, `Robô cortado em ${width}x${height}: ${key} ${JSON.stringify(point)}`);
    }
    assert.ok(await evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth+1'));
    if (width === 390 || width === 1440) {
      await evaluate('document.fonts.ready');
      const screenshot = await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
      await writeFile(path.join(qa,`fut-partida-etapa-a-${width}.png`),Buffer.from(screenshot.data,'base64'));
    }
  }
  console.log('Etapa A:', JSON.stringify({calls:match.calls,triangles:match.triangles,targets:match.targets.map(target=>target.vowel),rig:match.character.rig}));
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await evaluate('document.querySelector("canvas").dispatchEvent(new Event("webglcontextlost", {cancelable:true}))');
  assert.equal(await evaluate('Boolean(document.querySelector(".fl-scene-error button"))'), true);
  await evaluate('document.querySelector(".fl-scene-error button").click()');
  await waitFor(`document.querySelector('canvas')?.dataset.renderer === 'three' && window.__sceneReady.at(-1)?.mode === 'match'`);
  assert.equal(await evaluate('window.__sceneReady.at(-1).targets.length'), 2, 'Recuperação preserva os alvos e o modo da partida.');
  await send('Page.reload');
  for (let i = 0; i < 60; i++) {
    if (await evaluate('Boolean(document.querySelector(".fl-match"))')) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal(await evaluate('Boolean(document.querySelector(".fl-match"))'), true);
  await evaluate('document.querySelector(".fl-back").click()');
  await settle();
  assert.equal(await evaluate('location.hash'), '#fut-letras');
  await evaluate('history.back()');
  await settle();
  assert.equal(await evaluate('location.hash'), '#fut-letras/nivel-1');
  await go('fut-letras');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const width of [360,390,768,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<760});
    await settle();
    await waitFor(`document.querySelector('canvas')?.dataset.renderer === 'three'`);
    const size=await evaluate('({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,scene:document.querySelector(".fl-stadium").clientHeight})');
    assert.ok(size.scroll<=size.client+1,`Transbordamento Fut-Letras: ${width}px`);
    assert.ok(size.scene>=300,'Campo visível no celular.');
    const composition = await evaluate('window.__sceneReady.at(-1).points');
    for (const [name, point] of Object.entries(composition)) {
      assert.ok(Math.abs(point.x) < .96 && Math.abs(point.y) < .96 && point.z > -1 && point.z < 1, `${name} fora do enquadramento em ${width}px: ${JSON.stringify(point)}`);
    }
    if(width===390 || width===1440) {
      await evaluate('document.fonts.ready');
      await evaluate('Promise.all([...document.images].map(image=>image.decode().catch(()=>{})))');
      const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
      await writeFile(path.join(qa,`fut-letras-${width}.png`),Buffer.from(screenshot.data,'base64'));
    }
  }
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await new Promise(resolve => setTimeout(resolve, 400));
  const staticDraws = await evaluate('window.__gpuDraws');
  await new Promise(resolve => setTimeout(resolve, 400));
  assert.equal(await evaluate('window.__gpuDraws'), staticDraws, 'Movimento reduzido deve suspender o loop gráfico.');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await waitFor(`window.__gpuDraws > ${staticDraws}`);
  await evaluate('document.querySelector(".fl-stadium").style.display="none"');
  await new Promise(resolve => setTimeout(resolve, 400));
  const offscreenDraws = await evaluate('window.__gpuDraws');
  await new Promise(resolve => setTimeout(resolve, 400));
  assert.equal(await evaluate('window.__gpuDraws'), offscreenDraws, 'Cena fora da tela deve suspender o loop gráfico.');
  await evaluate('document.querySelector(".fl-stadium").style.display=""');
  await waitFor(`window.__gpuDraws > ${offscreenDraws}`);
  // Sem WebGL, mostrar erro recuperável, sem substituir o jogo por uma imagem.
  await evaluate('document.querySelector("canvas").dispatchEvent(new Event("webglcontextlost", {cancelable:true}))');
  assert.equal(await evaluate('Boolean(document.querySelector(".fl-scene-error button"))'), true);
  assert.equal(await evaluate(`(()=>{const b=document.querySelector('.fl-scene-error button'),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()`), true, 'O botão de recuperação deve estar acima do cenário e dos cartões.');
  await evaluate('document.querySelector(".fl-scene-error button").click()');
  await waitFor(`document.querySelector('canvas')?.dataset.renderer === 'three'`);
  assert.equal(await evaluate('document.querySelectorAll("canvas").length'), 1);
  await go('biblioteca');
  for (let i = 0; i < 4; i++) {
    await go(i % 2 === 0 ? 'fut-letras/nivel-1' : 'fut-letras');
    await waitFor(`document.querySelector('canvas')?.dataset.renderer === 'three'`);
    assert.equal(await evaluate('document.querySelectorAll("canvas").length'), 1);
    await go('biblioteca');
  }
  const disposals = await evaluate('window.__sceneDisposals');
  assert.ok(disposals.length >= 4);
  for (const disposal of disposals) {
    assert.ok(disposal.resources.geometries > 0 && disposal.resources.materials > 0 && disposal.resources.textures >= 2);
    assert.equal(disposal.animationStopped, true);
    assert.equal(disposal.memory.geometries, 0);
    assert.equal(disposal.memory.textures, 0);
  }
  console.log(`Limpeza: ${disposals.length} cenas desmontadas; geometrias e texturas zeradas no renderer.`);
  await go('fut-letras/nivel-2');
  assert.equal(await evaluate('location.hash'), '#fut-letras');
  await go('fut-letras/nivel-3');
  assert.equal(await evaluate('location.hash'), '#fut-letras');
  assert.equal(await evaluate('localStorage.length+sessionStorage.length'),0);
  assert.equal(await evaluate('document.cookie'), '');
  assert.deepEqual(errors,[]);
  console.log('PASSOU: Mundo de Jogos, saudação, três cartões, sem barra de categorias, jogos em desenvolvimento bloqueados, colunas responsivas, navegação e regressões do Fut-Letras com Three.js. 360–1440 px; sem armazenamento ou erros de console.');
} finally {
  socket?.close(); browser.kill(); server.close();
}
