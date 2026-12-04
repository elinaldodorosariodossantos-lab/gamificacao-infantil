# Corrida dos Números — Etapa 04

## Resultado

Obstáculos 3D de cone, barreira e caixa, distribuídos nas três faixas do circuito existente. O jogador continua usando setas/A/D e os botões de toque. A movimentação da pista, do cenário e da câmera foi preservada.

A colisão produz uma animação curta no carro, anel de impacto, seis pequenas partículas reutilizáveis, destaque no obstáculo e a mensagem “Ops! Desvie dos obstáculos!”. A velocidade diminui suavemente por 1,1 segundo e depois volta a acelerar. A direção permanece disponível, e a corrida não termina por uma colisão.

## Análise e arquitetura preservada

O projeto usa Three.js e TypeScript diretamente, com esbuild. Não há React/React Three Fiber instalado e não foi introduzida biblioteca de física. A Etapa 03 move um grupo com a pista e o cenário por uma transformação inversa do percurso. Os obstáculos agora pertencem a esse mesmo grupo: não têm uma velocidade independente que possa divergir do asfalto.

`CircuitScroll.sampleAhead` usa a curva existente para posicionar o objeto à frente do carro e orientar sua largura transversalmente à pista, inclusive nas curvas. A lógica de distribuição e colisão é independente do renderizador.

## Modelos e reutilização

- Cone laranja com base escura e duas faixas claras.
- Barreira laranja/clara, com pés, suportes e listras diagonais.
- Caixa azul arredondada, com bordas e losango de identificação.

A reserva é fixa: quatro fileiras com capacidade de até dois obstáculos por fileira. Os modelos compartilham geometrias/materiais por tipo e são desenhados com InstancedMesh. As instâncias visíveis são compactadas, evitando desenhar todos os espaços vazios da reserva. Matrizes e cores são reutilizadas; nenhum mesh é criado durante a corrida.

Objetos são preparados a longa distância e entram na faixa de visibilidade até 180 metros adiante. Após passar 22 metros atrás do carro, a fileira é reutilizada no final da fila, sempre longe do veículo. Os recursos dos três modelos e do efeito são preparados desde a montagem; não há crescimento de geometrias ao surgir um tipo diferente.

## Distribuição e dificuldade

- Centros das faixas: −3,8 m, 0 m e +3,8 m, dentro do asfalto existente de 12 m.
- Primeira fileira a 80 m, dando tempo inicial de reação.
- Intervalo inicial de 136 m, reduzido gradualmente até 104 m ao longo de três minutos de deslocamento.
- Começa com um obstáculo por fileira. Após 45 segundos, a probabilidade de dois cresce lentamente até 45%.
- No máximo duas faixas são ocupadas. Uma faixa segura é mantida em cada fileira, com mudança de no máximo uma faixa entre os caminhos seguros consecutivos.
- Mesmo uma mudança completa entre os centros extremos cabe no intervalo mínimo, considerando 100 km/h, deslocamento lateral de 3,4 m/s, reação de 0,85 s e o comprimento de passagem do carro/obstáculo.

O tempo controla somente a frequência, sem fases, desbloqueios ou progressão de níveis.

## Colisão e recuperação

A detecção usa caixas simplificadas no referencial da pista. Ela intersecta o segmento de movimento relativo do carro e do obstáculo com os limites laterais e longitudinais expandidos pelas dimensões dos dois objetos. Isso considera a passagem entre frames e o deslocamento lateral, evitando atravessar um obstáculo em uma atualização rápida.

Cada fileira registra o obstáculo atingido e a geração de reutilização. O mesmo objeto não pode aplicar várias penalizações. Uma proteção global curta também evita impactos encadeados no mesmo instante. Uma fileira com dois obstáculos gera no máximo uma penalização durante sua passagem.

A reação altera somente o visual do carro; não desloca o jogador para fora da pista ou bloqueia a direção. A redução de velocidade é contínua, sem salto instantâneo. Não há simulação física rígida ou encerramento da corrida. O HUD usa um temporizador do próprio ciclo de atualização, com limpeza ao desmontar.

## Arquivos criados

- `src/games/corrida-numeros/interaction/obstacles.ts`: distribuição, dificuldade e colisão contínua.
- `src/games/corrida-numeros/three/obstacles.ts`: três modelos e reserva instanciada.
- `src/games/corrida-numeros/three/impact.ts`: efeito visual reutilizável.
- `src/games/corrida-numeros/obstacle-hud.ts`: mensagem curta de impacto.
- `scripts/race-obstacle-tests.ts`: testes de regras, segurança, colisão, recuperação e reutilização.
- `scripts/check-race-obstacles.mjs`: executor dos testes de lógica.
- `scripts/check-race-obstacle-play.mjs`: colisão e desvios com controles reais no Chrome.
- `docs/corrida-numeros-etapa-04.md`: este documento.

## Arquivos modificados

- `src/games/corrida-numeros/scene.ts`: integração do pool, eventos, colisões e feedback no ciclo existente.
- `src/games/corrida-numeros/page.ts`: indicador/mensagem acessível de colisão.
- `src/games/corrida-numeros/interaction/speed.ts`: redução suave temporária após impacto.
- `src/games/corrida-numeros/three/circuit-scroll.ts`: amostragem de posições e direção sobre a curva existente.
- `src/games/corrida-numeros/three/model.ts`: descarte dos buffers de InstancedMesh.
- `dist/styles/corrida-numeros.css`: apresentação responsiva do aviso.
- `package.json`: comandos de testes da etapa.
- `README.md`: link para esta documentação.
- Gerados pelo build: `dist/src/games/corrida-numeros/scene.js` e `page.js`.

Não foram modificados os módulos do Fut-Letras, a plataforma, os controles laterais, a câmera, a pista ou a geometria do cenário. Nenhuma dependência foi adicionada.

## Executar e validar

```powershell
npm run dev
```

Abrir `http://127.0.0.1:5173/#corrida-numeros`. Usar setas/A/D ou manter os botões Esquerda/Direita pressionados para desviar.

```powershell
npm run check
npm run test:race:obstacles
```

O segundo comando compila e executa os testes específicos desta etapa. `npm run test:race` executa também as regressões das etapas anteriores.

## Testes realizados e resultados

- Três tipos e três faixas verificados, sem fileira totalmente bloqueada.
- Vinte sementes aleatórias, cada uma com dez minutos virtuais a 100 km/h: percurso seguro com atraso de reação de 0,85 s, sem colisões no trajeto de teste e sem intervalos abaixo de 104 m.
- Dificuldade gradual, reutilização e dimensões verificadas.
- Colisões contínuas, inclusive um frame que atravessa toda a zona do obstáculo e movimento lateral junto a um objeto.
- Desvio pela faixa livre sem colisão e penalização única pelo mesmo objeto.
- Redução de velocidade sem salto e retomada após o impacto.
- Pool constante durante dez mil atualizações, mantendo os mesmos meshes.
- Chrome: cone atingido por controles reais, mensagem/efeito/redução e somente uma penalização; barreira desviada sem colisão; bloco desviado com controles móveis, mantendo a corrida após o impacto.
- Computador, tablet e celular: 1440×900, 768×1024, 390×844 e 844×390, com enquadramento do carro preservado.
- Recursos estáveis em 62 geometrias e quantidade constante de texturas. Amostras finais próximas de 110 mil triângulos e abaixo de 120 chamadas de desenho, dentro dos limites anteriores de 200 mil triângulos/150 chamadas.
- Regressões de velocidade, rolagem, visibilidade da aba, câmera, teclado/toque, limites laterais, remontagem e perda de contexto passaram.
- Console sem erros inesperados; a cena descartada para de atualizar.

## Limitações e escopo

A colisão é uma aproximação por caixas no referencial do percurso; não há resposta de corpos rígidos. Os testes móveis usam emulação do Chrome, e o orçamento gráfico não substitui medição de FPS em aparelhos físicos.

Sem números ou vogais coletáveis, coleta, desafios educativos, áudio, narração, fases, progressão ou pontuação. Etapa 05 não iniciada.

## Prévias locais

- `.qa/corrida-obstaculo-cone.png`
- `.qa/corrida-obstaculo-barrier.png`
- `.qa/corrida-obstaculo-block.png`
- `.qa/corrida-obstaculos-celular-final.png`
- `.qa/corrida-obstaculos-impacto.png`
