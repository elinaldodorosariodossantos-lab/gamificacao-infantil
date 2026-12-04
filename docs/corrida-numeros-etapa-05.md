# Corrida dos Números — Etapa 05

## Resultado

Números de 1 a 10 com geometria extrudada, cores próprias, profundidade, bordas arredondadas, flutuação e giro suave. Os coletáveis acompanham o mesmo circuito móvel da pista, são registrados no contato com o carro e desaparecem com uma animação curta. A coleta atualiza o último número e o histórico da sessão sem reduzir a velocidade ou interromper a corrida.

Não há letras ou vogais entre os modelos. Não foram introduzidos áudio, objetivos educativos, fases, pontuação ou tela de conclusão.

## Arquitetura e modelos

O projeto permanece em Three.js e TypeScript com esbuild. React/React Three Fiber não estão instalados; nenhuma biblioteca nova foi adicionada.

Os contornos numéricos usam a fonte Baloo 2 ExtraBold já presente no projeto, com licença em `dist/assets/licenses/baloo2-OFL.txt`. O 8 recebeu correção óptica com dois vazados explícitos para evitar preenchimento indevido ao extrudar. Os contornos incluem somente 1–10, sem um alfabeto completo.

`number-geometry.ts` cria as geometrias uma única vez, com altura uniforme, inclusive para o 10, cuja largura é ajustada à faixa. A profundidade é de aproximadamente 0,4 m contando o bevel. Cada geometria possui somente dois grupos de desenho: face e bordas. As geometrias prontas são reutilizadas com InstancedMesh.

A animação usa matrizes mutáveis por delta time, sem estado React por frame. A flutuação tem amplitude de 0,14 m; o giro suave é limitado a aproximadamente 18 graus para cada lado, mantendo a leitura dos números. O halo pulsa discretamente. Ao coletar, o número sobe e encolhe por 0,42 segundo; o efeito verde dura 0,55 segundo.

## Distribuição e integração com obstáculos

A reserva contém quatro coletáveis. As faixas são as mesmas do restante da corrida: −3,8 m, 0 m e +3,8 m.

- Espaçamento mínimo de 58 m entre coletáveis.
- Distância longitudinal mínima de 22 m em relação às fileiras de obstáculos, independentemente da faixa.
- Ao ficar a menos de 52 m de uma fileira, o número só pode ocupar uma faixa livre dessa fileira.
- O planejador considera o deslocamento lateral disponível a 100 km/h, com reserva de reação, antes de escolher a próxima faixa.
- A sequência de valores usa uma bolsa embaralhada de 1–10. Cada bolsa contém os dez valores, sem criar um objetivo de completar a sequência.
- Novas fileiras de obstáculos são conferidas contra coletáveis futuros. Se necessário, somente objetos ainda além da área visível são reposicionados.
- Um objeto ultrapassado sai da área de coleta e depois é reutilizado à frente da fila, sem criar novos meshes.

Os números pertencem ao grupo móvel do circuito. Sua posição é amostrada na mesma curva da pista; portanto, acompanham a velocidade e as curvas sem um deslocamento independente que possa divergir do asfalto.

## Coleta e prevenção de duplicação

O contato usa teste contínuo do movimento relativo entre dois frames contra um volume expandido pelas dimensões do carro e do coletável. O cálculo cobre tanto o movimento longitudinal quanto o lateral, evitando atravessar o número sem coleta em um frame rápido.

O teste matemático foi extraído para `interaction/contact.ts` e também é usado pelos obstáculos, preservando seu comportamento anterior.

Cada instância possui identificador, geração e flag de coleta. O primeiro contato registra o valor, a faixa e a ordem do encontro. O mesmo objeto não registra novamente enquanto desaparece. Uma nova geração pode conter o mesmo valor numérico e produzir outro registro válido.

O histórico é mantido somente durante a partida atual. Valores repetidos em objetos diferentes são preservados na ordem encontrada. Ao sair da corrida, o histórico, os listeners e os recursos da cena são descartados.

## Interface e distinção da colisão

O painel apresenta último número em destaque e histórico horizontal rolável. Cada coleta acrescenta um item, sem reconstruir todo o histórico. O último item recebe destaque; os anteriores permanecem acessíveis pela rolagem.

A mensagem é “Você coletou o número N!”, com cor verde, halo e partículas próprios. A coleta não chama a penalização de velocidade nem a animação de impacto. Caso um aviso de colisão ainda esteja ativo, ele tem prioridade temporária no espaço das mensagens; o registro e o painel de coleta são atualizados normalmente.

O painel não cobre o carro e possui disposição específica para computador, tablet, celular e modo paisagem. O histórico cresce somente por coleta, conforme solicitado, e é liberado ao sair; o pool de modelos e os recursos gráficos permanecem constantes.

## Arquivos criados

- `src/games/corrida-numeros/interaction/contact.ts`: teste contínuo compartilhado de contato.
- `src/games/corrida-numeros/interaction/numbers.ts`: distribuição, bolsa de valores, contato, registro e reciclagem.
- `src/games/corrida-numeros/three/digit-outlines.ts`: arte vetorial numérica pré-gerada.
- `src/games/corrida-numeros/three/number-geometry.ts`: extrusão e normalização dos dez modelos.
- `src/games/corrida-numeros/three/numbers.ts`: pool instanciado, cores, flutuação, giro e desaparecimento.
- `src/games/corrida-numeros/three/collection-effect.ts`: efeito visual verde reutilizável.
- `src/games/corrida-numeros/collection-hud.ts`: último valor, histórico e mensagem de coleta.
- `scripts/generate-number-outlines.ps1`: regeneração opcional dos contornos usando a fonte local.
- `scripts/race-number-tests.ts`: testes de modelos, distribuição, coleta e reutilização.
- `scripts/check-race-numbers.mjs`: executor dos testes de lógica.
- `scripts/check-race-number-play.mjs`: testes reais de teclado/toque e interface no Chrome.
- `docs/corrida-numeros-etapa-05.md`: este documento.

## Arquivos modificados

- `src/games/corrida-numeros/scene.ts`: integração do pool, contato, animações e descarte.
- `src/games/corrida-numeros/page.ts`: painel e mensagem acessível de coleta.
- `src/games/corrida-numeros/interaction/obstacles.ts`: uso do teste de contato compartilhado, sem alteração das regras de colisão.
- `dist/styles/corrida-numeros.css`: painel e mensagens responsivos.
- `package.json`: testes da etapa e inclusão na regressão da corrida.
- `README.md`: referência desta etapa.
- Gerados pelo build: `dist/src/games/corrida-numeros/scene.js` e `page.js`.

Não foram alterados o Fut-Letras, o catálogo, os controles do carro, o sistema de velocidade, a câmera, a pista ou o cenário.

## Executar e validar

```powershell
npm run dev
```

Abrir `http://127.0.0.1:5173/#corrida-numeros` e conduzir o carro até os números usando setas/A/D ou os botões inferiores.

```powershell
npm run check
npm run test:race:numbers
```

O teste específico compila, verifica as regras e executa coletas reais no Chrome. A regressão completa das etapas anteriores é:

```powershell
npm run test:race
```

Os contornos já estão incluídos no código; a compilação e o jogo não dependem de GDI nem de fontes carregadas pela rede. Para regenerar a arte opcionalmente em Windows:

```powershell
powershell -File scripts/generate-number-outlines.ps1
```

## Validações

- Inspeção visual dos dez modelos, com atenção aos vazados de 4, 6, 8, 9 e 10.
- Geometria com profundidade real, altura uniforme, largura adequada e dois grupos de desenho; entradas fora de 1–10 são rejeitadas.
- Doze sementes aleatórias com três mil atualizações cada, verificando as três faixas, distância de obstáculos, faixas livres próximas e reserva fixa.
- Contato contínuo, desvio por outra faixa, não duplicação e coleta do mesmo valor em uma nova geração.
- Histórico em ordem e animação de desaparecimento.
- Modelos, geometrias e meshes reutilizados em mil atualizações do pool; teste de animação compara matrizes em tempos diferentes.
- Navegador: coleta com teclado e com toque, valor e histórico corretos, último item destacado, mensagem/efeito, desaparecimento e velocidade preservada.
- Passagem por outra faixa sem coleta indevida.
- Interface e carro em 1440×900, 768×1024, 390×844, 360×740 e 844×390, sem painel sobre o carro ou rolagem horizontal da página.
- Recursos estáveis em 75 geometrias e quantidade constante de texturas durante o teste de coleta. Amostras próximas de 120 mil triângulos, mantendo o orçamento de 200 mil triângulos e 150 chamadas de desenho.
- Descarte da cena e console sem erros inesperados.

## Problemas corrigidos e limitações

O 8 inicialmente perdia seus vazados devido aos contornos sobrepostos da fonte; a correção óptica foi validada por teste e imagem. Uma margem de 5 cm no afastamento resolve um caso de arredondamento que podia repetir o planejamento da posição de um coletável.

Os contatos usam volumes simplificados no referencial da pista, sem simulação de corpos rígidos. O histórico não é persistido fora da sessão. Toque é verificado por emulação do Chrome; não houve medição de FPS em aparelhos físicos.

Não foi iniciada a Etapa 06.

## Prévias locais

- `.qa/numeros-1-a-10.png`: os dez modelos.
- `.qa/corrida-coleta-desktop.png`: coleta e painel no computador.
- `.qa/corrida-coleta-celular.png`: coleta e painel no celular.

Resultado final: `npm run test:race` passou com a regressão completa das etapas 01–04 e os testes novos de coleta. `npm run check` e os testes de lógica preservados do Fut-Letras (`npm run test:game`) também passaram. As prévias de coleta foram atualizadas em resolução completa.
