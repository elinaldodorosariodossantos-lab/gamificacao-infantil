# Corrida dos Números — níveis e regras da partida

## Comportamento

A entrada do jogo agora abre a seleção de três níveis, com desbloqueio sequencial semelhante ao Fut-Letras. O Fut-Letras não foi modificado.

| Nível | Velocidade de cruzeiro | Vitória | Derrota |
|---|---|---|---|
| 1 | 60 km/h | Coletar os dez números diferentes, de 1 a 10 | Segunda colisão |
| 2 | 80 km/h | Mesma regra | Mesma regra |
| 3 | 100 km/h | Mesma regra | Mesma regra |

Os níveis 2 e 3 usam velocidades inicialmente escolhidas de 80 e 100 km/h. Todos os números podem ser coletados em qualquer ordem. Um valor repetido mantém o progresso, sem contar como outro número. O painel mostra os dez números e marca os já encontrados, além de apresentar colisões de 0 a 2. A corrida começa após a contagem 3–2–1.

O primeiro impacto mantém a recuperação visual e uma redução temporária da velocidade, que retorna ao cruzeiro do nível. O segundo impacto encerra a partida: pista e coleta param, aparece “Você perdeu!” e o botão “Reiniciar nível”. Reiniciar recria a sessão com zero números e zero colisões. O mesmo obstáculo não pode penalizar duas vezes.

Coletar o décimo número diferente encerra a corrida com vitória, mostra a chegada antes preparada, persiste a conclusão e libera o próximo nível. O jogador pode seguir para o próximo, reiniciar ou escolher um nível. No terceiro nível não existe botão para um quarto nível. O progresso usa a chave local `corrida-numeros-progress-v1`, independente do Fut-Letras; se o armazenamento estiver bloqueado, o progresso permanece em memória durante a sessão.

## Obstáculos e segurança

Além dos cones, barreiras e caixas anteriores, foram adicionados placas de advertência e buracos estilizados. São modelos 3D locais, sem downloads. Todos utilizam os pools e a colisão matemática existentes.

O intervalo entre fileiras na modalidade por níveis começa em 76 metros e chega gradualmente a 64 metros, em vez dos 136–104 metros da corrida anterior. Algumas fileiras têm dois obstáculos, mantendo uma faixa livre. A distribuição dos números continua evitando obstáculos e garantindo condições de coleta; a geração é testada em diferentes sementes. Não foram adicionadas paredes bloqueando as três faixas.

## Integração

- `levels.ts`: configurações, progresso independente e estado da partida; dez valores únicos, proteção contra duplicação e duas colisões.
- `levels-page.ts`: seleção e cartões bloqueados/desbloqueados.
- `level-run-hud.ts`: progresso dos números, colisões, vitória, derrota, reinício e próximo nível.
- `scene.ts`: liga a partida aos eventos reais, congela o deslocamento ao encerrar e usa o componente de chegada existente.
- `interaction/speed.ts`: velocidade de cruzeiro configurável, preservando desaceleração e recuperação existentes.
- `interaction/obstacles.ts` e `three/obstacles.ts`: distribuição mais frequente e modelos de placa/buraco.
- `audio/audio-manager.ts`: feedback final de vitória/derrota e encerramento do motor/música, respeitando volumes e silêncio global.
- `page.ts`, `dist/src/app.js`, `dist/styles/corrida-numeros.css` e `scripts/build.mjs`: markup, rotas, estilos e compilação.

Rotas: `#corrida-numeros` para seleção; `#corrida-numeros/nivel-1`, `nivel-2` e `nivel-3` para jogar. O acesso direto a nível bloqueado volta à seleção.

## Testes

Criados `scripts/check-race-levels.mjs` e `scripts/check-race-level-play.mjs`. Foram adaptados `check-race-audio-ui.mjs` e `check-race-audit.mjs` para seleção, objetivo e velocidades novos. Os comandos do `package.json` agora usam os testes da modalidade por níveis. Os testes antigos específicos da corrida infinita continuam no repositório como histórico, mas suas expectativas de desafios contínuos, velocidade crescente e ausência de derrota foram substituídas pelos testes do novo comportamento; os testes unitários dos componentes anteriores foram preservados.

Os testes de regras verificam três velocidades, dez números únicos, repetição sem avanço, vitória, derrota, segunda colisão, reinício, recuperação, desbloqueio, persistência e distribuição densa em 12 sementes. No navegador, foram realizados dois impactos reais, reinício, condução automática apenas pelos controles existentes até coletar dez números reais, vitória, próximo nível, persistência e enquadramento em cinco resoluções.

Comandos: `npm run dev` para executar; `npm run test:race:levels` para regras e partida; `npm run test:race` para a regressão da corrida; `npm run check` e `npm run test:game` para sintaxe/tipos e preservação das regras do Fut-Letras.

A captura de vitória `.qa/corrida-vitoria.png` vem de uma partida real concluída pelo teste, sem inserir números no estado do jogo. A verificação da velocidade do terceiro nível usa progresso semeado apenas no armazenamento do navegador de teste, para não repetir uma segunda corrida completa. As capturas de seleção e derrota estão em `.qa/corrida-niveis.png` e `.qa/corrida-perdeu.png`.

## Limitações

Computador e celular foram verificados em Chrome com toque emulado. Não houve teste em aparelhos físicos nem avaliação humana dos timbres. O desempenho medido no navegador de testes sem GPU não representa o desempenho de dispositivos reais. Não há ranking, backend ou pontuação geral.

## Garagem 3D e escolha de cor

A seleção dos níveis agora apresenta quatro carros 3D: azul, vermelho, rosa e lilás. São quatro variações de pintura do modelo existente, com rodas animadas, balanço suave e destaque da opção selecionada. A interface funciona por mouse, teclado e toque, preserva a escolha ao trocar de tela e a salva com a chave local independente `corrida-numeros-car-v1`.

Um único renderer WebGL desenha as quatro prévias em áreas separadas. A animação pausa quando a garagem sai da área visível ou a página é ocultada; respeita a preferência por movimento reduzido. Ao entrar na corrida, o renderer da garagem e seus recursos são liberados. A cor escolhida é aplicada ao carro real, inclusive ao reiniciar o nível. Sem WebGL, as opções de seleção continuam disponíveis com uma apresentação alternativa.

Arquivos adicionais: `src/games/corrida-numeros/car-selection.ts`, `garage.ts`, alteração parametrizada de cor em `three/car.ts`, integração de `levels-page.ts`, `scene.ts`, `dist/src/app.js`, estilos e build. Teste novo: `scripts/check-race-garage.mjs`, executado por `npm run test:race:garage`.

O teste da garagem passou para as quatro opções, seleção única, armazenamento, aplicação real do lilás dentro da corrida, retorno à garagem, celular, descarte e movimento reduzido. Foram geradas `.qa/corrida-garagem-desktop.png`, `.qa/corrida-garagem-celular.png` e `.qa/corrida-carro-lilas.png`.

Durante a revisão dos níveis, também foi corrigida a seleção dos elementos dos contadores: os atributos de diagnóstico do canvas tinham os mesmos nomes dos campos do HUD. Os seletores agora ficam restritos aos painéis corretos. A auditoria passou comparando o contador visível ao conjunto real de números encontrados, além de verificar painéis, recursos e três remontagens em cinco resoluções.

## Correção de visibilidade dos buracos

Foi corrigida a atualização das instâncias de buracos e placas: o ciclo final atualizava apenas cones, barreiras e caixas, mantendo os modelos novos com contagem zero. Os cinco tipos agora atualizam contagem e buffers normalmente. O buraco recebeu centro escuro e aro amarelo/preto, com boa separação do asfalto e sem mudar sua regra de colisão.

Passaram compilação, `npm run check`, `node scripts/check-race-levels.mjs`, `node scripts/check-race-potholes.mjs` e `node scripts/check-race-pothole-play.mjs`. O teste visual registrou o buraco na pista real e dirigiu o carro sobre ele, confirmando uma única colisão. Capturas: `.qa/corrida-buraco-visivel.png` e `.qa/corrida-buraco-impacto.png`. Comando específico: `npm run test:race:potholes`.

## Mais obstáculos e chegada ao completar os dez números

A distribuição por níveis passou de intervalos de 76–64 metros para 68–64 metros e a chance inicial de fileiras duplas subiu de 35% para 72%, aumentando suavemente até 80%. Uma faixa livre continua garantida. Ao reciclar uma fileira, o gerador agora respeita o espaço dos números já posicionados, evitando bloquear ou adiar indefinidamente o último número. Os parâmetros de afastamento são compartilhados entre os geradores.

A chegada não depende de tempo, distância ou voltas. Somente o décimo número **diferente** aciona a linha quadriculada e o pórtico CHEGADA! em 3D. A vitória já fica confirmada nesse instante; segue uma breve animação de cruzamento sem novas colisões e, depois, aparece o resultado com reinício/próximo nível. A faixa quadriculada fixa do início continua sendo a largada.

Arquivos desta alteração: `interaction/obstacles.ts`, `interaction/numbers.ts`, `scene.ts`, `finish-presentation.ts`, `level-run-hud.ts`, novo `three/finish-line.ts`, estilos e testes. `scripts/check-race-finish.mjs` verificou faixa livre, aproximadamente 71% de fileiras duplas na amostra e disponibilidade dos dez valores em 16 sementes. O teste de componentes confirmou ausência de chegada com nove números, ativação única com dez, posicionamento correto no circuito transformado e resultado somente depois da animação. Comando: `npm run test:race:finish`.

A regressão no navegador também passou com a maior densidade: vitória após dez coletas reais, chegada 3D visível, resultado após a travessia, desbloqueio e persistência. A partida de vitória de teste não registrou colisões. Os cenários de duas colisões, derrota e reinício passaram na mesma execução. Captura da travessia: `.qa/corrida-linha-chegada.png`. Passaram ainda `npm run check` e as regressões de níveis, obstáculos, números e visibilidade dos buracos.

## Circuito ampliado e novos tipos de obstáculos

O traçado passou de aproximadamente 386 para 822 metros, preservando a largura e as três faixas. Há novas retas, curvas e trecho de retorno. Cercas, guias e marcações se distribuem pela extensão completa; a vegetação e o céu foram ajustados para evitar áreas vazias ou cortes no cenário.

Foram acrescentados pneus na pista, manchas de óleo e cavaletes de obras aos cones, placas, buracos, barreiras e caixas: oito tipos ao todo. Todos usam colisão matemática e instâncias reutilizadas. A lista de tipos passou a ser compartilhada entre geração e renderização, evitando que um modelo novo seja criado mas permaneça invisível. A reserva de espaço para números e a faixa livre foram mantidas. Óleo conta como obstáculo; não introduz uma mecânica de derrapagem independente.

A vitória permanece na coleta dos dez valores diferentes, com chegada 3D; duas colisões ainda encerram a partida. Velocidades e seleção dos carros não foram alteradas.

Arquivos principais: `three/track.ts`, `three/environment.ts`, `three/obstacles.ts`, `interaction/obstacles.ts`, `scene.ts` e testes. Foram criados `scripts/check-race-expansion.mjs` e `scripts/check-race-expanded-play.mjs`. Comando específico: `npm run test:race:expansion`.

A validação mediu 822 metros, verificou os oito tipos visíveis e colisão/desvio para cada tipo, além da largura nas curvas. Passaram as verificações de níveis, disponibilidade dos dez números em 16 sementes e chegada. O cenário final passou em cinco resoluções, com 115 geometrias e dez texturas constantes e aproximadamente 209 mil triângulos/141 chamadas de desenho na largada. A pista e o gramado recebem sombras; superfícies planas e marcações deixaram de projetar sombras desnecessárias sobre o próprio chão, mantendo a sombra dos carros, obstáculos e pórticos.

No teste de integração do circuito ampliado, pneus e óleo foram vistos na pista e atingidos com os controles reais: cada contato registrou uma única colisão. Capturas: `.qa/corrida-obstaculo-tires.png` e `.qa/corrida-obstaculo-oil.png`. Os testes usam Chrome e emulação de telas; não representam teste em aparelhos físicos.

## Distribuição final pelo percurso

A regra foi atualizada: os dez números agora têm posições fixas ao longo de toda a pista e a corrida só termina na linha de chegada. Consulte [a documentação do percurso](corrida-numeros-percurso.md), que substitui o encerramento imediato ao coletar o décimo valor descrito nas versões anteriores.
