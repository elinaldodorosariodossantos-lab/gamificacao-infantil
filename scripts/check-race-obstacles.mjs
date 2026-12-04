import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
await mkdir('.qa',{recursive:true});
await build({entryPoints:['scripts/race-obstacle-tests.ts'],outfile:'.qa/race-obstacle-tests.mjs',bundle:true,platform:'node',format:'esm',packages:'external'});
await import('../.qa/race-obstacle-tests.mjs?run='+Date.now());
