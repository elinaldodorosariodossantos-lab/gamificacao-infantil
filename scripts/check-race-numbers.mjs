import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
await mkdir('.qa',{recursive:true});
await build({entryPoints:['scripts/race-number-tests.ts'],outfile:'.qa/race-number-tests.mjs',bundle:true,platform:'node',format:'esm',packages:'external'});
await import('../.qa/race-number-tests.mjs?run='+Date.now());
