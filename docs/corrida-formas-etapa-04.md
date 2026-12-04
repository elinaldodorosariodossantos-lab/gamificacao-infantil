# Corrida das Formas — Etapa 04

## Corrida e início

A biblioteca continua abrindo `#corrida-formas/personagens`. Depois de escolher um dos cinco personagens, Vamos Jogar abre a rota original `#corrida-formas` e inicia a corrida. A escolha e os controles das etapas anteriores foram preservados.

O acesso direto ou recarregamento de `#corrida-formas` mostra o botão Começar, sem mover o mundo antes da confirmação. O pedido de início vindo da seleção é mantido somente em memória e consumido pela rota; não é salvo como autorização para recargas futuras. `ShapesRunSpeed.start()` é idempotente e impede inícios duplicados. Selecionar um cartão não inicia a corrida.

## Velocidade

Valores em `interaction/speed.ts`:

- Saída suave: 0 a 4 m/s em 1,2 segundo, usando smoothstep.
- Ritmo inicial: 4 m/s, ou 14,4 km/h, mantido por 8 segundos após a saída.
- Aceleração: 0,08 m/s², equivalente a 0,288 km/h por segundo.
- Máximo: 10 m/s, ou 36 km/h, atingido após aproximadamente 84,2 segundos de corrida ativa.

A integração analítica calcula a distância percorrida, evitando diferenças cumulativas entre taxas de quadros. A aceleração depende apenas do tempo ativo, sem coletáveis ou pontuação. Um indicador compacto mostra a velocidade arredondada em km/h e só atualiza seu texto quando o valor inteiro muda.

Ao perder foco ou ocultar a aba, a animação é pausada. Velocidade, distância e tempo ativo ficam congelados. Ao voltar, o delta é reiniciado, sem avanço acumulado. Pulo/deslize são cancelados durante a interrupção conforme a Etapa 03.

## Movimento contínuo e reciclagem

`ShapesWorldScroll` mantém o personagem em coordenadas de jogo, movendo o mundo no eixo Z em direção à câmera. Todos os elementos do cenário usam a mesma distância da corrida. Os controles laterais e a altura do pulo continuam independentes da velocidade.

A pista usa 11 segmentos de 24 metros. Cada segmento mantém suas geometrias e materiais; quando sai completamente por trás da câmera, sua posição é reciclada para a frente. O comprimento total e a margem de névoa mantêm a pista visível sem revelar o fim. As marcações entre faixas agora são tracejadas para tornar o deslocamento perceptível.

A cidade foi organizada em um módulo de 240 metros, com limites e periodicidade compatíveis entre gramado, grades, árvores, prédios e postes. Duas cópias instanciadas de cada material repetem esse módulo. A matriz de cada cópia é atualizada; não se criam novas árvores, meshes ou materiais durante a corrida. Portal, placa, nuvens e balões permanecem decorativos e acompanham o circuito.

O personagem mantém Z fixo e os mesmos limites das três faixas. A câmera conserva o acompanhamento horizontal suave e a altura estável, sem trepidação ou efeitos que escondam a pista.

## Arquivos criados

- `src/games/corrida-formas/interaction/speed.ts`: velocidade, tempo e distância.
- `src/games/corrida-formas/three/world-scroll.ts`: pools fixos e reciclagem.
- `scripts/check-shapes-speed.mjs`: simulação de velocidade e continuidade.
- `scripts/check-shapes-run.mjs`: início e corrida no navegador.
- `docs/corrida-formas-etapa-04.md`: este documento.

## Arquivos modificados

- `src/games/corrida-formas/scene.ts`: integração da corrida, início, pausa e velocímetro.
- `src/games/corrida-formas/three/track.ts`: segmentos adicionais e marcações tracejadas.
- `src/games/corrida-formas/three/scenery.ts`: periodicidade do módulo urbano.
- `src/games/corrida-formas/page.ts`: confirmação de início e indicador de velocidade.
- `dist/styles/corrida-formas.css`: estilos dos novos elementos.
- `dist/src/app.js`: pedido de início da seleção, consumido uma vez pela rota.
- `scripts/check-shapes-movement.mjs`: início explícito no acesso direto e controle durante o movimento da pista.
- `scripts/check-shapes-stage1.mjs`: nomenclatura da pista contínua; demais verificações preservadas.
- `package.json`: comando test:shapes:run.
- `README.md`: acesso e validação.
- Bundles gerados em `dist/src/games/corrida-formas/`.

Não foram alterados arquivos-fonte do Fut-Letras, da Corrida dos Números, da seleção de personagens ou do catálogo da biblioteca. Não foram adicionadas dependências.

## Executar e validar

Execute `npm run dev` e abra o jogo pela biblioteca. Escolha o personagem e pressione Vamos Jogar. A/D ou setas trocam as faixas; W/Cima pula; S/Baixo desliza; os quatro botões continuam disponíveis.

Acesso direto: `http://127.0.0.1:5173/#corrida-formas` pede Começar antes de movimentar o mundo.

Validação completa: `npm run test:shapes:run`.

A simulação verifica início único, rampa, período confortável, aceleração suave, limite, distância equivalente em 20/30/60/120 FPS e 40 mil atualizações com continuidade entre segmentos e os mesmos objetos reutilizados. No navegador, verifica início pela seleção e pelo botão, duplo clique, pausa/retorno por foco, velocidade e distância crescentes, geometrias estáveis, alinhamento do personagem, navegação e console sem erros. Capturas: `.qa/corrida-formas-corrida-*.png`.

As regressões das etapas anteriores validam teclado, toque, pulo, deslize, enquadramento, escolha dos cinco personagens, persistência, descarte e responsividade em seis resoluções. A lógica da câmera possui ainda o teste de enquadramento para os cinco modelos em trocas rápidas com pulo.

## Limitações

O circuito repete um conjunto visual fixo de cidade. Os personagens continuam com animações procedurais temporárias, sem esqueleto externo. Os testes móveis usam emulação do Chrome; o desempenho em aparelhos físicos precisa ser avaliado no dispositivo.

Não há obstáculos, colisões, formas coletáveis, desafios, áudio, pontuação, fases ou novos personagens. A Etapa 05 não foi iniciada.
