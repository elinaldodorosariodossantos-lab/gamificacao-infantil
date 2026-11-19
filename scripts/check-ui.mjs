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
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const next = ++id; const timer = setTimeout(()=>reject(new Error(`CDP timeout: ${method}`)),15000); pending.set(next, { resolve:v=>{clearTimeout(timer);resolve(v)}, reject:e=>{clearTimeout(timer);reject(e)} }); socket.send(JSON.stringify({ id: next, method, params })); });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const settle = () => new Promise(r => setTimeout(r, 150));
  const go = async hash => { await evaluate(`location.hash=${JSON.stringify(hash)}`); await settle(); };
  console.log('Chrome conectado.');
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.navigate', { url: origin });

  for (let i = 0; i < 60; i++) { if (await evaluate('Boolean(document.querySelector(".library"))')) break; await new Promise(r => setTimeout(r, 100)); }
  assert.equal(await evaluate('document.querySelectorAll(".game-card").length'), 7);
  assert.equal(await evaluate('document.querySelectorAll("input,form,.profile-button,.desktop-nav,.mobile-nav").length'), 0);
  const filters = {'Letras':1,'Números':1,'Cores e formas':2,'Memória e lógica':3,'Todos':7};
  for (const [filter,count] of Object.entries(filters)) {
    await evaluate(`[...document.querySelectorAll('[data-filter]')].find(e=>e.dataset.filter===${JSON.stringify(filter)}).click()`);
    assert.equal(await evaluate('document.querySelectorAll(".game-card").length'), count);
  }
  for (const game of ['fut-letras','corrida-numeros','caca-cores','mundo-formas','memoria-sons','ligue-pares','sequencia-maluca']) {
    await evaluate(`(()=>{const trigger=document.querySelector('[data-game="${game}"].card-link');trigger.focus();trigger.click()})()`);
    assert.equal(await evaluate('document.querySelector("dialog").open'), true);
    assert.equal(await evaluate('location.hash'), '#biblioteca');
    await evaluate(`document.querySelector('[data-action="close-modal"]').click()`);
    assert.equal(await evaluate('document.querySelector("dialog").open'), false);
    await settle();
    assert.equal(await evaluate('document.activeElement.classList.contains("card-link")'), true);
  }
  await evaluate(`document.querySelector('[data-game="fut-letras"]').click()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await settle();
  assert.equal(await evaluate('document.querySelector("dialog").open'), false);
  for (const legacy of ['apresentacao','perfil','inicio','evolucao','jogo/fut-letras']) {
    await go(legacy);
    assert.equal(await evaluate('location.hash'), '#biblioteca');
    assert.equal(await evaluate('document.querySelectorAll(".game-card").length'),7);
    assert.equal(await evaluate('document.querySelectorAll("input,form").length'),0);
  }
  for (const width of [360,390,768,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<760});
    await settle();
    let sizes=await evaluate('({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})');
    assert.ok(sizes.scroll<=sizes.client+1,`Transbordamento da biblioteca: ${width}px`);
    await evaluate(`document.querySelector('[data-game="fut-letras"]').click()`);
    sizes=await evaluate('({scroll:document.querySelector("dialog").scrollWidth,client:document.querySelector("dialog").clientWidth})');
    assert.ok(sizes.scroll<=sizes.client+1,`Transbordamento da prévia: ${width}px`);
    await evaluate('document.querySelector("dialog").close()');
    if(width===390 || width===1440) {
      const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
      await writeFile(path.join(qa,`biblioteca-unica-${width}.png`),Buffer.from(screenshot.data,'base64'));
    }
  }
  assert.equal(await evaluate('localStorage.length+sessionStorage.length'),0);
  assert.equal(await evaluate('document.cookie'), '');
  assert.deepEqual(errors,[]);
  console.log('PASSOU: biblioteca única, 5 filtros, 7 prévias, Escape e retorno de foco, rotas antigas, ausência de formulários e armazenamento, layout de 360 a 1440 px. Sem exceções JavaScript.');
} finally {
  socket?.close(); browser.kill(); server.close();
}
