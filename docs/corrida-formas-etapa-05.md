# Corrida das Formas — Etapa 05

## Obstáculos

A corrida usa três modelos 3D originais, sem áudio ou coletáveis:

- Barreira baixa laranja, com faixas de sinalização e seta para cima: pular ou trocar de faixa.
- Passagem elevada roxa, com abertura e seta para baixo: deslizar pelo centro ou trocar de faixa.
- Bloqueio alto azul, com faixas amarelas e setas laterais: trocar de faixa. O pulo não permite atravessá-lo.

São objetos de sinalização, diferentes dos futuros itens educativos.

## Distribuição e reciclagem

`ShapesObstacleField` mantém seis posições lógicas, com IDs fixos e gerações incrementadas. O primeiro obstáculo fica a 40 metros, permitindo aproximadamente dez segundos iniciais para se familiarizar com os controles. A escolha dos tipos usa uma sacola embaralhada com os três modelos; as faixas variam e a mesma faixa não se repete mais de duas vezes consecutivas.

Cada posição ocupa apenas uma faixa. As outras duas permanecem livres. A distância entre posições é `max(18 m, velocidade × 2,8 s) + 4 a 11 m`: aproximadamente 22–29 metros no ritmo inicial e 32–39 metros no máximo. Assim, a velocidade maior também recebe espaçamento maior para preservar a reação e evitar sobreposição.

Os obstáculos se deslocam pela mesma distância usada na pista e na cidade. Ao passar 14 metros atrás do personagem, uma posição é reciclada depois do obstáculo mais distante. Não são criados meshes durante a corrida.

`ShapesObstacleView` usa reservas instanciadas por material e tipo, com capacidade fixa. Os modelos são construídos uma vez. Geometrias e materiais são reutilizados; os dados de transformação e cor são atualizados. O efeito de impacto também é criado antecipadamente.

## Colisões

O teste usa caixas leves e varredura entre os estados anterior e atual do frame. A interseção considera posição lateral real, distância longitudinal, pés durante o salto e altura efetiva ao deslizar. Não usa a faixa alvo para decidir um impacto, nem a caixa completa de cabelo, mãos ou coroa; assim, acessórios maiores não provocam colisões falsas.

A barreira baixa ocupa até 0,8 metro de altura. Pés acima dela evitam o impacto. A barra elevada começa a 2 metros; a postura baixa compartilhada pela lógica e animação permite passar por baixo. Os postes laterais dessa passagem também têm colisores próprios. O bloqueio tem 3,6 metros de altura e exige desvio lateral.

O deslize mantém a mesma temporização da etapa anterior; seu fator visual agora fica no estado compartilhado de movimento. Isso permite à colisão e ao desenho usarem a mesma postura, em vez de apenas testar se a tecla foi pressionada.

Uma posição já atingida não gera outro impacto até ser reciclada com nova geração. Existe também proteção de 1,1 segundo entre impactos. A verificação contínua evita atravessar um objeto entre frames sem detecção.

## Feedback e recuperação

O impacto mostra brevemente a ação recomendada, destaca o obstáculo, exibe um anel leve no chão e uma reação curta do personagem. O mundo faz uma micro-pausa de 0,18 segundo e depois continua no ritmo da corrida. Os comandos permanecem disponíveis. O salto ou deslize não fica preso; seus estados continuam com retorno automático.

Não há vidas, pontuação, reinício automático ou tela de derrota. A contagem técnica de impactos em data attributes serve apenas aos testes e não aparece como indicador de jogo.

## Arquivos criados

- `src/games/corrida-formas/interaction/obstacles.ts`: tipos, distribuição, colisores, varredura e reciclagem.
- `src/games/corrida-formas/three/obstacles.ts`: modelos instanciados e efeito visual.
- `src/games/corrida-formas/obstacle-feedback.ts`: mensagem breve de recuperação.
- `scripts/check-shapes-obstacles.mjs`: testes de lógica e pools.
- `scripts/check-shapes-obstacle-play.mjs`: teste de colisão real no navegador.
- `docs/corrida-formas-etapa-05.md`: este documento.

## Arquivos modificados

- `src/games/corrida-formas/scene.ts`: integração com distância, colisões, reação e descarte.
- `src/games/corrida-formas/interaction/movement.ts`: fator de deslize compartilhado.
- `src/games/corrida-formas/three/runner-animation.ts`: postura sincronizada com o colisor.
- `src/games/corrida-formas/page.ts`: região de feedback acessível.
- `dist/styles/corrida-formas.css`: mensagem e destaque de impacto.
- `scripts/check-shapes-stage1.mjs`: orçamento de recursos ajustado para incluir os três modelos instanciados e o anel: até 120 chamadas de desenho e 95 geometrias.
- `package.json`: comando de validação.
- `README.md`: acesso à documentação.
- Bundles gerados em `dist/src/games/corrida-formas/`.

Não foram modificados arquivos-fonte do Fut-Letras, da Corrida dos Números, da seleção de personagens, das rotas ou da biblioteca. A tecnologia permanece Three.js e TypeScript, sem biblioteca de física nova.

## Executar e validar

Execute `npm run dev`, abra Corrida das Formas, escolha um personagem e pressione Vamos Jogar. O acesso direto `#corrida-formas` mantém o botão Começar. Use A/D ou setas para desviar, W/Cima para pular e S/Baixo para deslizar. Os quatro botões continuam disponíveis para toque.

Validação: `npm run test:shapes:obstacles`.

Os testes de domínio verificam os três tipos, três faixas, salto/deslize/desvio corretos a 4 e 10 m/s, impactos reais, postes, varredura e ausência de repetição em 20/30/60/120 FPS. A distribuição é exercitada em 24 sementes, garantindo distância mínima, duas faixas livres e reservas estáveis. O teste visual provoca uma colisão real, confere o feedback e a recuperação sem reinício, valida os controles após o impacto e verifica o console e o descarte. Capturas: `.qa/corrida-formas-obstaculos-*.png`.

As regressões verificam seleção dos cinco personagens, início único, velocidade, câmera, teclado, toque, cancelamento e responsividade. A validação móvel usa emulação do Chrome; aparelhos físicos ainda precisam de avaliação de desempenho.

## Limitações

As colisões usam o núcleo do corpo e caixas de sinalização, não física esquelética. As reações são procedurais. A pista mantém sempre uma alternativa lateral livre, sendo adequada à prática inicial de crianças. Obstáculos não projetam sombras dinâmicas adicionais para manter o custo de desenho controlado.

Nenhuma forma coletável, desafio, áudio, pontuação, vida, fase ou personagem foi adicionado. A Etapa 06 não foi iniciada.

O ciclo da cena processa o tempo do quadro em subpassos de até 0,05 segundo, com recuperação limitada a 0,25 segundo por quadro. Dessa forma, taxas entre 4 e 20 FPS não desaceleram artificialmente a lógica, e a colisão continua usando passos pequenos. Ao retomar de pausa, o relógio é reiniciado. A reciclagem também impõe uma distância mínima de 40 metros caso um avanço excepcional ultrapasse todo o pool.
