# Corrida das Formas — passos articulados

Os cinco personagens agora possuem articulações de quadril, joelho, tornozelo, ombro e cotovelo. Antes, toda a geometria era fundida em uma pose rígida: apenas o corpo oscilava. A nova modelagem preserva os rostos, roupas e materiais e adiciona um esqueleto compartilhado por material.

Na corrida, os pés alternam apoio no chão e elevação para o próximo passo. Os joelhos flexionam, os tornozelos mantêm a orientação dos tênis e os braços balançam em oposição. O movimento é calculado pelo tempo da simulação, mantendo consistência em 30/60/120 FPS. Pulo e deslize usam poses próprias e depois retornam aos passos. A configuração de movimento reduzido diminui a amplitude e remove a oscilação decorativa do tronco.

O desenho continua agrupado por material, agora com SkinnedMesh. Não foi criado um mesh adicional para cada parte. O teste de cena continua usando o mesmo orçamento de até 120 chamadas de desenho e 95 geometrias. O esqueleto e sua textura são descartados ao sair/reiniciar.

## Arquivos

- Criado `src/games/corrida-formas/three/runner-rig.ts`.
- Alterados `three/runner.ts`, `three/runner-animation.ts` e `three/primitives.ts`, dentro da mesma modalidade.
- Criados `scripts/check-shapes-gait.mjs` e `scripts/check-shapes-gait-play.mjs`.
- Ajustado `scripts/check-shapes-camera.mjs` para atualizar as matrizes como o renderizador faz antes de medir um modelo articulado.
- Atualizados `scripts/check-shapes-audit.mjs`, `package.json` e os bundles gerados da Corrida das Formas.

Nenhuma regra, controle, velocidade, desafio, áudio ou outro jogo foi modificado.

## Validar

Execute `npm run dev`, entre na Corrida das Formas e escolha qualquer personagem. Observe a alternância das pernas e dos braços, depois pule, deslize e troque de faixa. Pause e retome; reinicie para conferir a nova sessão.

Execute `npm run test:shapes:gait` para verificar os cinco esqueletos, apoio/elevação dos pés, deformação real dos vértices, braços opostos, consistência entre FPS, redução de movimento, descarte, câmera e controles no navegador.

As capturas `.qa/corrida-formas-passos-0.png`, `-1.png` e `-2.png` mostram instantes da corrida com a Menina. A renderização foi inspecionada no Chrome; aparelhos físicos e Safari/iOS não foram testados nesta alteração.
