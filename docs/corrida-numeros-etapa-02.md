# Corrida dos Números — Etapa 02

## Resultado

Movimentação lateral contínua na pista existente, com setas esquerda/direita, A/D e dois botões grandes com Pointer Events. Segurar o controle mantém o deslocamento; soltar interrompe o deslocamento lateral imediatamente. A orientação visual, o esterçamento e a inclinação retornam suavemente ao neutro. O carro permanece na posição lateral escolhida.

A câmera acompanha o veículo com amortecimento exponencial. As rodas existentes possuem pivôs de esterçamento dianteiro e rotação, preservando a geometria, os materiais e o acabamento da Etapa 01. A pista, o ambiente e a iluminação foram mantidos. O carro não avança no eixo longitudinal.

## Arquitetura

A plataforma continua usando Three.js, TypeScript e esbuild diretamente. React/React Three Fiber não estão instalados; não foram adicionados. O estado mutável do movimento fica em uma classe independente do DOM e o ciclo de atualização usa requestAnimationFrame com delta time. Não existe estado de interface atualizado por frame.

- Movimento lateral: 3,4 metros por segundo enquanto houver entrada válida, sem aceleração ou frenagem.
- Limite do centro: ±4,1 metros. A margem protege toda a largura do carro, inclusive aerofólio, rodas esterçadas e rotação visual, dentro do asfalto de 12 metros.
- Teclas repetidas usam um Set: autorepeat não aumenta a velocidade. Direções opostas simultâneas se anulam; ao liberar uma, a outra continua funcionando.
- Pointer capture, pointerup, pointercancel e lostpointercapture liberam os botões. blur da janela e aba oculta limpam todas as entradas.
- O delta de uma atualização é limitado a 50 ms para evitar saltos após travamentos. Ocultar a aba cancela o frame pendente. Retornar não recupera teclas antigas.
- O loop permanece ativo apenas durante deslocamento ou estabilização das animações/câmera. Ao estabilizar, volta ao desenho sob demanda da Etapa 01.
- AbortController remove os listeners ao desmontar; ResizeObserver e requestAnimationFrame também são encerrados. O descarte WebGL existente foi preservado.

## Arquivos criados

- `src/games/corrida-numeros/interaction/controls.ts`: teclado, Pointer Events e ciclo de vida das entradas.
- `src/games/corrida-numeros/interaction/movement.ts`: posição, limites, esterçamento, inclinação, rodas e acompanhamento lateral da câmera.
- `scripts/race-movement-tests.ts`: testes de lógica e limites da geometria completa.
- `scripts/check-race-movement.mjs`: execução dos testes de lógica.
- `scripts/check-race-controls.mjs`: testes reais de teclado, mouse e toque no Chrome.
- `docs/corrida-numeros-etapa-02.md`: este documento.

## Arquivos modificados

- `src/games/corrida-numeros/scene.ts`: atualização por delta time, aplicação das animações e integração dos controles.
- `src/games/corrida-numeros/three/car.ts`: separação das rodas e da carroceria em grupos animáveis, mantendo o modelo original.
- `src/games/corrida-numeros/three/camera.ts`: deslocamento lateral de acompanhamento.
- `src/games/corrida-numeros/page.ts`: instrução e botões de direção.
- `dist/styles/corrida-numeros.css`: controles responsivos, estado pressionado, foco e suporte a toque.
- `package.json`: inclusão das novas verificações nos comandos de teste.
- `README.md`: referência desta etapa.
- Gerados pelo build: `dist/src/games/corrida-numeros/scene.js` e `page.js`.

Não foram alterados os módulos da pista, do ambiente, da iluminação, do Fut-Letras ou das demais modalidades nesta etapa. Nenhuma dependência foi adicionada.

## Executar e testar manualmente

```powershell
npm run dev
```

Abrir `http://127.0.0.1:5173/#corrida-numeros`.

1. Segurar seta esquerda ou A: verificar deslocamento contínuo e parada na borda esquerda.
2. Soltar: verificar parada do deslocamento e retorno suave da direção/inclinação, mantendo a posição escolhida.
3. Repetir com seta direita ou D.
4. Segurar esquerda e direita simultaneamente: verificar cancelamento das direções; liberar uma e verificar que a outra funciona.
5. No celular, manter cada botão pressionado e soltar. Arrastar o dedo para fora e soltar também deve encerrar a entrada.
6. Trocar de janela/aba durante o movimento e retornar: o carro deve ficar parado até uma nova entrada.
7. Conferir rodas e câmera durante os movimentos, além da ausência de sobreposição dos botões com o carro em orientação vertical e horizontal.
8. Voltar ao catálogo, reabrir a corrida e repetir os controles.

## Verificação automatizada

```powershell
npm run check
npm run test:race
```

`test:race` compila e executa os testes de lógica, a regressão visual da Etapa 01 e os novos controles. Usa o Chrome e a infraestrutura de testes já existentes; `CHROME_PATH` permite selecionar outro executável.

Resultados:

- Delta time validado em 30, 60, 120 e 144 FPS simulados, com a mesma distância lateral por segundo.
- Limites testados com a geometria completa e com as animações máximas de direção/inclinação.
- Setas, A/D, tecla mantida, autorepeat, soltura, direções opostas, perda de foco e captura, pointercancel e botões com toque/mouse passaram no navegador.
- Carro e controles enquadrados em 1440×900, 390×844, 360×740 e 844×390.
- Aproximadamente 106 mil triângulos e 93–95 chamadas de desenho, dentro do orçamento do teste anterior. As chamadas aumentaram porque as quatro rodas agora precisam se mover independentemente.
- Retorno ao catálogo, remontagem e descarte passaram, sem erros no console. Loop de animação suspenso após estabilização.

As verificações de toque usam emulação do navegador; não são uma medição de desempenho em aparelhos físicos. Não há problema funcional conhecido nos cenários testados.

Prévias locais: `.qa/corrida-controles-desktop.png`, `.qa/corrida-controles-celular.png` e `.qa/corrida-controles-paisagem.png`.

## Limites mantidos

Sem obstáculos, coleta, colisões com objetos, fases, áudio, pontos, aceleração ou frenagem. Etapa 03 não iniciada.
