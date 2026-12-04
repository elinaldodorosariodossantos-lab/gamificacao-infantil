import {build} from 'esbuild';
import {mkdir} from 'node:fs/promises';
await mkdir('.qa',{recursive:true});
await build({entryPoints:['scripts/race-challenge-tests.ts'],outfile:'.qa/race-challenge-tests.mjs',bundle:true,platform:'node',format:'esm',packages:'external'});
await import('../.qa/race-challenge-tests.mjs?run='+Date.now());
