import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
await mkdir('.qa',{recursive:true});
await build({entryPoints:['scripts/race-speed-tests.ts'],outfile:'.qa/race-speed-tests.mjs',bundle:true,platform:'node',format:'esm',packages:'external'});
await import('../.qa/race-speed-tests.mjs?run='+Date.now());
