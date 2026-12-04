# Corrida das Formas — Etapa 01

## Implementação

Rota: `#corrida-formas`. Abra pelo terceiro cartão disponível da biblioteca. O cartão de Caça às Cores e sua prévia continuam disponíveis.

A plataforma existente usa HTML/CSS, TypeScript, Three.js 0.187 e esbuild. Não usa React ou React Three Fiber. O novo jogo segue as rotas por hash, carregamento dinâmico da cena e função de descarte já usados pela plataforma, sem dependências novas.

A cena é um parque original em tons de lilás, verde, turquesa e amarelo, com calçadas, árvores, bancos, prédios, sinalizadores e um pórtico decorativo. A pista tem três faixas com separadores tracejados e limites laterais. Um robô temporário fica parado no centro, com câmera atrás e acima dele.

Os nove segmentos de pista são grupos separados. A configuração exporta os centros das faixas e as dimensões para futuras etapas. Câmera, pista, cenário e personagem são módulos separados. Não há controles, seleção de personagem, animação da pista, obstáculos, coletáveis, áudio, pontuação ou fases.

A cena renderiza somente ao abrir, redimensionar e retornar à aba. Geometrias estáticas são agrupadas por material, a resolução usa limite de 1,5 para a densidade de pixels e as sombras usam um mapa de 1024 pixels. Ao sair, ResizeObserver, eventos, geometrias, materiais, sombras e renderer são liberados.

## Arquivos criados

- `src/games/corrida-formas/page.ts`: marcação da página e retorno.
- `src/games/corrida-formas/scene.ts`: montagem, iluminação, redimensionamento e descarte.
- `src/games/corrida-formas/three/track.ts`: pista e configuração das faixas.
- `src/games/corrida-formas/three/scenery.ts`: parque e decoração.
- `src/games/corrida-formas/three/runner.ts`: robô temporário.
- `src/games/corrida-formas/three/camera.ts`: enquadramento responsivo.
- `src/games/corrida-formas/three/primitives.ts`: modelagem, agrupamento e liberação.
- `dist/styles/corrida-formas.css`: estilos isolados da página.
- `dist/assets/library/shapes-cover.svg`: capa original do cartão.
- `scripts/check-shapes-stage1.mjs`: testes de navegador.
- Este documento.

## Arquivos modificados

- `src/library/data.ts`: novo jogo disponível.
- `src/library/game-card.ts`: título do novo cartão.
- `dist/src/app.js`: nova rota e descarte ao navegar.
- `dist/index.html`: inclusão do CSS.
- `scripts/build.mjs`: compilação dos novos módulos.
- `package.json`: comando `test:shapes`.
- `scripts/check-ui.mjs`: contagem do catálogo atualizada para quatro cartões.
- `README.md`: instruções de acesso.
- Arquivos compilados de `dist/src/library/` e `dist/src/games/corrida-formas/` gerados pelo build.

Nenhum arquivo-fonte do Fut-Letras ou da Corrida dos Números foi alterado nesta etapa.

## Executar e validar

1. Execute `npm run dev` na raiz do projeto.
2. Acesse `http://127.0.0.1:5173/#biblioteca` e abra Corrida das Formas, ou use `http://127.0.0.1:5173/#corrida-formas`.
3. Verifique três faixas, robô centralizado, pista livre à frente e retorno pelo botão de seta.
4. Execute `npm run test:shapes` para repetir a verificação automatizada.

O teste cobre 1440×900, 1024×768, 768×1024, 390×844, 360×740 e 844×390: enquadramento, três faixas projetadas, ausência de corte horizontal, alvo de toque, cena sem loop de animação, reabertura e descarte, preservação da prévia anterior e console sem erros. Capturas ficam em `.qa/corrida-formas-*.png`.

Também foram executadas verificações de TypeScript/sintaxe e regressões dos jogos existentes. Os limites automatizados de 100 chamadas de desenho e 80 geometrias foram respeitados. A validação móvel foi feita por emulação no Chrome; tablets e celulares físicos ainda precisam de avaliação de desempenho no dispositivo.

A Etapa 02 não foi iniciada.

A regressão ampla `node scripts/check-ui.mjs` concluiu as verificações funcionais, mas falhou na asserção final de console por bloqueios de `navigator.vibrate` no Fut-Letras em automação sem ativação de toque. Essa limitação não aparece no teste isolado da Corrida das Formas. O jogo existente não foi alterado para contornar a restrição.

## Revisão visual pela referência

A base visual foi atualizada para uma cidade colorida: asfalto com textura procedural, três faixas contínuas, meio-fio azul e branco, grades amarelas, lojas, bancos, postes, árvores com copas compostas, balões, placa ilustrada e portal curvo com estrela e bandeiras decorativas. O robô foi substituído por um único personagem humano temporário em pose estática de corrida. A câmera ficou mais baixa e próxima. Pista e personagem continuam parados. Não foram acrescentados pausa, moedas, pontuação ou sistemas da Etapa 02 mostrados na referência. As texturas locais são liberadas ao sair. As seis resoluções passaram novamente dentro do limite original de 100 chamadas de desenho.

A entrada pela biblioteca agora passa pela [seleção da Etapa 02](corrida-formas-etapa-02.md). A rota direta do cenário e os recursos desta Etapa 01 foram preservados.
