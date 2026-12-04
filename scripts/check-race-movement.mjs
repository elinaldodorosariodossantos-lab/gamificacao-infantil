import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
await mkdir('.qa',{recursive:true});
await build({entryPoints:['scripts/race-movement-tests.ts'],outfile:'.qa/race-movement-tests.mjs',bundle:true,platform:'node',format:'esm',packages:'external'});
await import('../.qa/race-movement-tests.mjs?run='+Date.now());
