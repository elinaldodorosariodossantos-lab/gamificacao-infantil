import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
await mkdir('.qa', { recursive: true });
await build({entryPoints:['scripts/game-tests.ts'],outfile:'.qa/game-tests.mjs',bundle:true,platform:'node',format:'esm'});
await import('../.qa/game-tests.mjs');
