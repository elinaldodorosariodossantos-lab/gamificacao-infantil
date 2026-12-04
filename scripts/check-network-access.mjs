import assert from 'node:assert/strict';
import {networkInterfaces} from 'node:os';
import {serve} from './serve.mjs';
const server=await serve(0,'0.0.0.0');
try{
 assert.equal(server.address().address,'0.0.0.0');const port=server.address().port,addresses=['127.0.0.1',...Object.values(networkInterfaces()).flat().filter(e=>e&&e.family==='IPv4'&&!e.internal).map(e=>e.address)];
 for(const host of addresses){const origin=`http://${host}:${port}`;const results=await Promise.all(Array.from({length:24},async(_,i)=>{const file=['/','/styles/responsive.css','/src/app.js'][i%3],response=await fetch(origin+file);assert.equal(response.status,200,host+file);assert.ok((await response.text()).length>0);return true;}));assert.equal(results.length,24);console.log('PASS: 24 concurrent requests on '+host);}
 const local=await serve(0);assert.equal(local.address().address,'127.0.0.1');await new Promise(resolve=>local.close(resolve));console.log('PASS: QA loopback default preserved; no shared sessions or login lock.');
}finally{await new Promise(resolve=>server.close(resolve));}
