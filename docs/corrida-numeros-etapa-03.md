# Corrida dos Números — Etapa 03

## Resultado e análise anterior

As etapas anteriores usam Three.js e TypeScript diretamente, com esbuild. O circuito fechado existente está em `three/track.ts`; o carro e a câmera possuem módulos próprios, e os controles laterais usam Pointer Events/teclado e um ciclo requestAnimationFrame por delta time. React e React Three Fiber não estão instalados e não foram adicionados.

A Etapa 03 reaproveita a pista, suas marcações, o cenário, a iluminação e o carro. Nenhuma dessas geometrias foi redesenhada ou substituída. O circuito existente foi mantido como percurso fechado, repetido continuamente.

## Funcionamento

- `SpeedController` começa em 45 km/h e eleva gradualmente a velocidade desejada até 100 km/h. Uma resposta exponencial suaviza a aceleração. A distância de cada atualização é integrada analiticamente, inclusive na transição para o teto, evitando dependência da taxa de quadros.
- `CircuitScroll` avança sobre a curva existente com base nessa distância. O grupo que contém pista e cenário recebe a transformação inversa do ponto e da direção do percurso. Assim, o mundo passa sob o carro, que mantém sua posição de corrida e os controles laterais já implementados.
- O asfalto, faixas, zebras, largada, gramado, árvores, bandeiras, cercas e arquibancada pertencem ao mesmo grupo móvel. Todos acompanham a mesma distância, com a perspectiva produzindo profundidade natural.
- Ao completar o circuito, a distância é reduzida por módulo do comprimento do percurso. A curva é fechada: seus trechos e objetos voltam a passar sem criar novos meshes, sem descarte/recarga no meio da corrida e sem intervalo vazio entre repetições.
- A rotação das rodas acompanha a distância longitudinal, preservando o esterçamento e a inclinação lateral da etapa anterior. A câmera continua em terceira pessoa com amortecimento lateral.
- O indicador exibe km/h e uma barra proporcional. O texto/ARIA/barra só são atualizados quando muda o valor inteiro exibido; não há estado React por frame.
- Perder o foco desacelera suavemente. Retornar retoma a aceleração a partir da velocidade atual, sem salto para o máximo. Ocultar a aba suspende a animação e o percurso. O tempo oculto não é somado ao retornar.
- O delta visual é limitado a 100 ms para evitar saltos após travamentos. Frames, listeners e recursos WebGL são encerrados ao sair da modalidade ou perder o contexto gráfico.

## Arquivos criados

- `src/games/corrida-numeros/interaction/speed.ts`: velocidade, aceleração, desaceleração e integração da distância.
- `src/games/corrida-numeros/three/circuit-scroll.ts`: transformação do circuito e repetição das geometrias existentes.
- `scripts/race-speed-tests.ts`: testes de velocidade e continuidade.
- `scripts/check-race-speed.mjs`: execução dos testes de lógica.
- `scripts/check-race-scroll.mjs`: teste de navegador da rolagem, velocímetro, foco, memória e responsividade.
- `docs/corrida-numeros-etapa-03.md`: este documento.

## Arquivos modificados

- `src/games/corrida-numeros/scene.ts`: grupo móvel, velocidade e distância no ciclo existente, rodas, foco/visibilidade e diagnóstico.
- `src/games/corrida-numeros/page.ts`: velocímetro acessível e descrição do cenário em movimento.
- `dist/styles/corrida-numeros.css`: indicador compacto de velocidade e barra responsiva.
- `scripts/check-race-controls.mjs`: preserva a regressão dos controles; agora espera rolagem contínua quando não há entrada lateral. Direções simultâneas são enviadas no mesmo ciclo para testar oposição sem confundir atraso entre comandos do navegador com movimento indevido.
- `package.json`: testes novos incluídos em `test:race` e `test`.
- `README.md`: referência da etapa.
- Gerados pelo build: `dist/src/games/corrida-numeros/scene.js` e `page.js`.

Não foram alterados os fontes da pista, do ambiente, do carro, da câmera, da lógica lateral, do catálogo ou do Fut-Letras. Não há dependência nova.

## Executar

```powershell
npm run dev
```

Abrir `http://127.0.0.1:5173/#corrida-numeros`. A corrida visual começa automaticamente. Usar setas/A/D ou manter os botões Esquerda/Direita pressionados. A velocidade aumenta automaticamente; não foram introduzidos comandos de acelerador ou freio.

## Validar

```powershell
npm run check
npm run test:race
```

Verificações realizadas:

1. Lógica de velocidade em 10, 20, 30, 60, 120 e 144 FPS simulados: mesma distância integrada, início em 45 km/h, aceleração gradual e teto de 100 km/h.
2. Desaceleração até zero e retomada progressiva sem salto na velocidade.
3. Circuito fechado: transformação idêntica após uma volta, transição contínua na repetição e dez mil voltas virtuais sem posições inválidas.
4. Rolagem contínua e rotação das rodas no navegador mesmo sem comando lateral.
5. Valor do velocímetro igual à velocidade calculada e nunca acima do teto.
6. Cenário e pista em grupo único, com quantidade estável de geometrias e texturas durante as verificações.
7. Controles de esquerda/direita com teclado, tecla mantida, autorepeat, liberação, oposição de teclas, mouse e toque. Cancelamento, perda de captura/foco e limites da pista preservados.
8. Enquadramento e indicador em 1440×900, 390×844, 360×740 e 844×390; botões sem cobrir o veículo.
9. Suspensão da aba, retorno ao catálogo e remontagem sem atualização de uma cena descartada ou listeners duplicados.
10. Console sem erros inesperados. Regressão de perda de contexto WebGL também passou.

Amostras de renderização ficaram abaixo de 100 chamadas de desenho e aproximadamente 106 mil triângulos. O teste de rolagem registrou 50 geometrias com quantidade constante de texturas. O número de chamadas varia conforme os trechos do cenário que entram no campo de visão; os limites automatizados continuam em 150 chamadas e 200 mil triângulos.

## Limitações

O percurso repete o circuito fechado da Etapa 01. O teste de desempenho verifica orçamento gráfico e estabilidade de recursos no Chrome local; não substitui medição de FPS em celulares físicos. Toques são verificados por emulação. Em travamentos superiores a 100 ms, o limite de delta prioriza evitar um salto visual grande.

Sem obstáculos, cones ou barreiras novas, coleta, colisões, desafios educativos, áudio, fases, progressão ou pontuação. Etapa 04 não iniciada.

Prévias: `.qa/corrida-velocidade-desktop.png` e `.qa/corrida-velocidade-celular.png`.
