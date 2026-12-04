# Corrida das Formas — Etapa 03

## Controles e comportamento

A rota `#corrida-formas` mantém a pista e a cidade estáticas, utilizando o personagem escolhido na seleção da Etapa 02.

- Esquerda/A e Direita/D: mudam uma faixa por pressionamento, com deslocamento amortecido entre -4, 0 e 4 metros. Segurar a tecla não repete o comando.
- Cima/W: pulo de 0,8 segundo, com altura de 2,1 metros, seguido de aterrissagem breve. Um novo pulo ou deslize é rejeitado durante o salto.
- Baixo/S: deslize de 0,72 segundo, com retorno automático. Pulo e deslize são mutuamente exclusivos.
- Quatro botões de ícones oferecem as mesmas ações para toque e mouse. Um toque realiza uma ação; manter pressionado não repete.

A troca de faixa pode ocorrer durante o pulo ou o deslize. Os limites são aplicados ao índice da faixa; a posição interpola sem sair dos limites laterais.

Não há gestos de swipe preexistentes neste jogo. Foram usados botões grandes com Pointer Events, captura de ponteiro e tratamento de pointerup, pointercancel e lostpointercapture. A região de jogo impede rolagem e seleção de texto por toque. Os controles ficam nas laterais, deixando o personagem visível no centro.

Perda de foco ou aba oculta limpa as teclas/ponteiros, cancela pulo/deslize e pausa a animação. Ao voltar, o delta é reiniciado, evitando saltos de posição ou movimentos presos.

## Arquitetura

`ShapesMovement` é uma classe independente de DOM/Three.js, compartilhada pelos cinco personagens. Concentra faixa alvo, posição interpolada, estados de ação, parábola do pulo, temporização de deslize/aterrissagem e acompanhamento horizontal da câmera.

`ShapesControls` traduz teclado e ponteiros em comandos discretos. Usa event.repeat e um conjunto de teclas pressionadas para bloquear repetições; os listeners são removidos ao desmontar.

`ShapesRunnerAnimation` aplica animações procedurais temporárias ao modelo existente: oscilação de corrida no lugar, inclinação lateral, elevação de pulo, compressão de aterrissagem e postura baixa de deslize. Os modelos não possuem esqueleto ou clips externos; não foi introduzida animação esquelética.

A cena usa requestAnimationFrame e delta time limitado após interrupções. Não há React nem React Three Fiber neste repositório; o projeto continua com Three.js e TypeScript. Geometrias, materiais e modelos não são recriados por frame. O tamanho do renderer muda apenas no redimensionamento, e as estruturas de cálculo dos limites visuais são reutilizadas.

A câmera mantém altura estável durante pulo e deslize. Sua posição horizontal acompanha suavemente o personagem, sem oscilar verticalmente. O cenário permanece fixo.

## Arquivos criados

- `src/games/corrida-formas/interaction/movement.ts`
- `src/games/corrida-formas/interaction/controls.ts`
- `src/games/corrida-formas/three/runner-animation.ts`
- `scripts/check-shapes-camera.mjs`: enquadramento dos cinco modelos durante pulo e trocas duplas.
- `scripts/check-shapes-movement.mjs`
- `docs/corrida-formas-etapa-03.md`

## Arquivos modificados

- `src/games/corrida-formas/scene.ts`: ciclo de animação, integração, foco e descarte.
- `src/games/corrida-formas/three/camera.ts`: acompanhamento horizontal.
- `src/games/corrida-formas/page.ts`: controles e instrução curta.
- `dist/styles/corrida-formas.css`: botões responsivos e comportamento do toque.
- `scripts/check-shapes-stage1.mjs`: a pista permanece estática, mas o personagem agora anima.
- `package.json`: comando test:shapes:movement.
- `README.md`: instruções da etapa.
- Bundles gerados de `dist/src/games/corrida-formas/`.

Nenhum arquivo-fonte do Fut-Letras, da Corrida dos Números, da seleção de personagens ou do catálogo foi alterado.

## Executar e validar

Execute `npm run dev`, abra a Corrida das Formas pela biblioteca, escolha um personagem e pressione Vamos Jogar. Use A/D/W/S, as setas ou os quatro botões.

Validação automatizada: `npm run test:shapes:movement`.

Os testes verificam física em 30/60/120 FPS, limites, uma faixa por tecla, repetição bloqueada, pulo completo e sem salto duplo, deslize temporizado, teclado, toque/cancelamento, recuperação após perda de foco, câmera, descarte e ausência de erros no console. O layout é exercitado em 1440×900, 1024×768, 768×1024, 390×844, 360×740 e 844×390. Os testes das Etapas 01 e 02 continuam cobrindo seleção, persistência, integração dos cinco modelos e a pista de três faixas.

As capturas ficam em `.qa/corrida-formas-controles-*.png`. Celulares/tablets foram validados por emulação do Chrome; desempenho físico deve ser conferido no aparelho.

A pista não se movimenta e não há velocidade, obstáculos, colisões, coletáveis, áudio, pontuação ou fases. A Etapa 04 não foi iniciada.

O deslocamento lateral tem limite de 14 m/s, com desaceleração suave ao chegar à faixa. Isso evita cruzamentos instantâneos em comandos muito rápidos. A inclinação foi limitada a aproximadamente sete graus e a câmera em retrato recebeu margem adicional de visão. O teste de câmera inclui salto durante duas trocas consecutivas, nas duas direções, para os cinco modelos e 20/30/60/120 FPS.
