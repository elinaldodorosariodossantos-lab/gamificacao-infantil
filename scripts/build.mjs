import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';
await build({
  entryPoints: ['page', 'scene', 'levels', 'level-card', 'navigation', 'domain/progression'].map(name => `src/games/fut-letras/${name}.ts`),
  outdir: 'dist/src/games/fut-letras',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  legalComments: 'eof',
  plugins: [{ name: 'shared-platform-components', setup(builder) {
    builder.onResolve({ filter: /dist\/src\/components\.js$/ }, () => ({ path: '../../components.js', external: true }));
  } }],
});
await build({
  entryPoints: ['library', 'data'].map(name => `src/library/${name}.ts`),
  outdir: 'dist/src/library',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  plugins: [{ name: 'shared-platform-components', setup(builder) {
    builder.onResolve({ filter: /dist\/src\/components\.js$/ }, () => ({ path: '../components.js', external: true }));
  } }],
});
await build({entryPoints:['page','scene','levels','levels-page','car-selection','garage'].map(name=>'src/games/corrida-numeros/'+name+'.ts'),outdir:'dist/src/games/corrida-numeros',bundle:true,splitting:true,format:'esm',target:'es2022',minify:true,legalComments:'eof'});
await mkdir('dist/assets/corrida-numeros/audio',{recursive:true});
await copyFile('som/comemora\u00e7\u00e3o.mpeg','dist/assets/corrida-numeros/audio/correct.mpeg');
await copyFile('som/perdeu.mpeg','dist/assets/corrida-numeros/audio/wrong.mpeg');
await copyFile('som/corrida de numeros.mpeg','dist/assets/corrida-numeros/audio/background.mpeg');
await mkdir('dist/assets/fut-letras/som', { recursive: true });
await copyFile('som/comemora\u00e7\u00e3o.mpeg','dist/assets/fut-letras/som/comemoracao.mpeg');
await copyFile('som/perdeu.mpeg','dist/assets/fut-letras/som/perdeu.mpeg');
await mkdir('dist/assets/licenses', { recursive: true });
await copyFile('node_modules/three/LICENSE', 'dist/assets/licenses/three-MIT.txt');
console.log('Mundo de Jogos: biblioteca e Fut-Letras compilados; Three.js empacotado localmente.');

await build({entryPoints:['page','scene','target','characters','character-menu-page','character-menu'].map(name=>'src/games/corrida-formas/'+name+'.ts'),outdir:'dist/src/games/corrida-formas',bundle:true,splitting:true,format:'esm',target:'es2022',minify:true,legalComments:'eof'});
