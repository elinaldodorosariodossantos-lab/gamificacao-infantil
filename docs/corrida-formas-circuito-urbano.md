# Corrida das Formas — circuito urbano e gestos

A corrida ganhou um cenário original de bondes, inspirado nas referências de ritmo e perspectiva de um endless runner urbano. A plataforma e os demais jogos permanecem iguais.

## Mudanças

- Três corredores com pares de trilhos e dormentes, chão de tom quente e plataformas laterais.
- Fachadas coloridas mais próximas do percurso, estruturas aéreas e fios reciclados com a cidade, reforçando profundidade e movimento.
- O bloqueio alto agora é um bonde estilizado, com cabine, vidros, faróis, teto e rodas. Seu volume de colisão acompanha o comprimento do veículo. Barreiras baixas continuam exigindo pulo/desvio; passagens elevadas permitem deslizar/desviar.
- Até 12 posições reutilizáveis de formas. Há duas formas introdutórias na faixa central, a 16 e 26 metros. Nos espaços maiores entre obstáculos aparecem pares de formas separados por 8 metros na mesma faixa, evitando uma troca rápida entre elas. Alvos e distrações continuam alternando.
- Gestos no canvas: deslizar para esquerda/direita muda uma faixa; para cima pula; para baixo desliza. Teclado e quatro botões continuam disponíveis. O gesto exige pelo menos 36 pixels e aceita até 1,5 segundo, ignorando diagonais ambíguas, toques curtos e arrastos longos. Cancelamento, perda de captura e perda de foco limpam o gesto.
- O fim do gesto também pode liberar Web Audio. Um pedido anterior de áudio ainda suspenso é retomado dentro da nova interação, sem criar outro contexto ou reproduzir sons antigos.

O objetivo continua sendo coletar três formas do tipo solicitado. Não foram adicionados moedas, ranking, pontos, novos personagens ou um sistema de fases. A progressão de velocidade e seu limite não foram alterados.

## Segurança do percurso e desempenho

Cada obstáculo ocupa uma faixa; duas permanecem livres. Os pares usam uma faixa diferente dos obstáculos que delimitam seu espaço. A margem longitudinal de 8 metros dos obstáculos permanece. Formas próximas do jogador não são substituídas ao trocar de desafio.

Pista, cidade, bondes e formas usam os pools anteriores. Não são criados meshes durante a corrida. Trilhos e estruturas são agrupados por material; os bondes são instanciados. O orçamento existente de até 120 chamadas de desenho e 95 geometrias foi preservado na validação do navegador.

## Arquivos

- `src/games/corrida-formas/three/track.ts`: trilhos, dormentes e superfície.
- `src/games/corrida-formas/three/scenery.ts`: corredor urbano e estruturas aéreas.
- `src/games/corrida-formas/three/obstacles.ts`: bonde original.
- `src/games/corrida-formas/interaction/obstacles.ts`: dimensões de colisão do bonde.
- `src/games/corrida-formas/interaction/collectibles.ts`: pool ampliado e pares seguros.
- `src/games/corrida-formas/interaction/swipes.ts`: reconhecimento e ciclo dos gestos.
- `src/games/corrida-formas/interaction/controls.ts`: integração dos gestos e limpeza.
- `src/games/corrida-formas/scene.ts` e `audio/audio-manager.ts`: liberação do áudio no fim do toque.
- `scripts/check-shapes-swipes.mjs` e `check-shapes-urban-play.mjs`: testes novos.
- `scripts/check-shapes-collectibles.mjs` e `check-shapes-challenges.mjs`: invariantes e fixtures ajustadas ao novo pool.
- `scripts/check-shapes-audit.mjs`, `package.json` e bundles gerados da modalidade.

## Executar e conferir

Execute `npm run dev`, abra Corrida das Formas pela biblioteca e escolha seu personagem. Teste as quatro direções deslizando sobre o cenário ou use os botões/setas/WASD. Observe o bonde ocupando uma faixa, as barreiras e os pares de formas nas rotas livres.

Execute `npm run test:shapes:urban` para compilar e validar gestos, colisões, distribuição, desafios e integração no navegador. As simulações verificam 24 sementes de distribuição e 16 trajetos completos com desvios. O navegador verifica os quatro gestos reais, cancelamento, desbloqueio do áudio, desktop/celular e descarte. Pulo, deslize, teclado, botões e uma rodada educativa completa também foram revalidados.

Capturas: `.qa/corrida-formas-circuito-urbano-mobile.png` e `-desktop.png`. A validação móvel usa emulação no Chrome; aparelhos físicos e Safari/iOS precisam de conferência própria.

## Resultado da validação

- Compilação e verificação de sintaxe aprovadas.
- Distribuição de formas aprovada em 24 sementes, mantendo margens e pool fixo.
- Dezesseis trajetos simulados concluíram desafios sem impactos, com os novos volumes de bonde e pares de formas.
- Colisões, desvio, pulo e deslize aprovados a 20/30/60/120 FPS.
- Rodada educativa completa no Chrome aprovada, incluindo outra forma, 3/3, novo alvo e continuidade da velocidade.
- Teclado e botões aprovados em seis resoluções, com foco e cancelamento de toque.
- Quatro gestos reais e cancelamento aprovados; o áudio foi desbloqueado pelo toque sem um botão extra.
- Renderização desktop/celular, descarte e console aprovados, preservando o orçamento da cena.

Os eventos do teste de gesto usam timestamps de 200 ms. Isso evita confundir a latência da renderização por software do navegador de teste com um arrasto lento do usuário. A tolerância real continua em 1,5 segundo. Os testes de música/efeitos do controlador também passaram após o ajuste de desbloqueio.
