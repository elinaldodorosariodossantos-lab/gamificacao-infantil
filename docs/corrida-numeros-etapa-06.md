# Corrida dos Números — Etapa 06

## Resultado

Uma sequência contínua de desafios solicita um número entre 1 e 10. O alvo e a instrução ficam visíveis durante a corrida. Coletar um distrator mantém o mesmo desafio; coletar o alvo produz feedback positivo e prepara o próximo desafio depois de uma animação breve.

Não há pontuação, áudio, fases, desbloqueios ou tela final. Movimentação, pista, cenário, velocidade, obstáculos, colisões e histórico de coleta permanecem ativos.

## Análise e arquitetura

O projeto continua em Three.js e TypeScript com esbuild. As etapas anteriores já separam controle, deslocamento do circuito, velocidade, obstáculos, coletáveis e HUD. React/React Three Fiber não estão instalados e não foram adicionados.

O controlador `NumericChallenges` é independente do DOM e da renderização. Ele mantém alvo, índice, fase, feedback e uma revisão do estado. O HUD só altera seus elementos quando essa revisão muda; as animações continuam no ciclo existente por delta time.

## Escolha e validação do alvo

- Usa uma bolsa embaralhada com os números 1–10, com fonte aleatória injetável para testes reproduzíveis.
- Cada bolsa percorre os dez valores. Ao trocar de bolsa, o primeiro novo alvo é ajustado caso repita imediatamente o anterior.
- Começa em `active`, com “Colete o número N” e “Desafio 1”.
- Ao receber uma coleta, compara o valor ao alvo atual.
- Distrator: continua em `active`, preservando alvo e índice, e mostra “O N não é o número pedido. Tente novamente!”. Não altera a velocidade nem aplica impacto.
- Alvo correto: entra em `success` por 1,25 segundo. Exibe “Muito bem! Você encontrou o número N!”, destaca o alvo e o registro no histórico e usa o efeito de coleta em tom dourado.
- Somente depois desse intervalo escolhe outro alvo e incrementa o índice. Não existe timeout para abandonar um desafio não concluído.
- Coletas recebidas durante o feedback são mantidas no histórico, mas não concluem um segundo desafio.

A sequência crescente da coleta é validada pelo controlador. Registros repetidos ou antigos são ignorados; a flag por objeto/geração da Etapa 05 continua impedindo coletas duplicadas na origem.

## Garantia de solução

A reserva fixa de coletáveis passa de quatro para cinco posições. Isso mantém pelo menos um objeto futuro fora da área visível, considerando o espaçamento mínimo de 58 m e a visibilidade de 180 m. Não aumenta a quantidade de geometrias dos dez modelos.

`NumberField.setTarget` procura primeiro um exemplar não coletado do alvo adiante do carro. Se não existir, atribui o valor a um objeto que ainda não está visível. Na montagem inicial, pode preparar um objeto antes da primeira renderização.

A posição e a faixa planejadas não são alteradas ao atribuir um alvo. Portanto, continuam valendo a distância mínima de 22 m das fileiras de obstáculos, a escolha de faixas livres próximas e os limites laterais. Um número já visível nunca troca de valor por causa de um novo desafio.

Se o jogador deixar o alvo passar, a verificação mantém outro exemplar disponível à frente. A corrida pode continuar até que o número seja encontrado, sem reiniciar o desafio ou remover controles.

## Interface e feedback

- Painel do desafio com índice, instrução curta e alvo em destaque.
- Painel de último número e histórico preservado.
- Mensagem azul e encorajadora para distratores, sem animação de impacto.
- Destaque verde/dourado, pulso breve no alvo e efeito de sucesso para o acerto.
- Corrida e direção disponíveis durante todo o feedback.
- Colisões reais continuam tendo o aviso próprio. Caso os avisos coincidam, o espaço da mensagem de colisão mantém prioridade, enquanto o painel do desafio e o histórico continuam atualizados.

No celular, desafio e histórico ficam lado a lado, ocupando a mesma faixa superior. No tablet e no computador, usam espaços separados. O modo paisagem possui disposição própria. Os painéis não cobrem o carro nos tamanhos testados.

## Arquivos criados

- `src/games/corrida-numeros/interaction/challenges.ts`: sequência, validação e transição dos desafios.
- `src/games/corrida-numeros/challenge-hud.ts`: painel do alvo e índice.
- `scripts/race-challenge-tests.ts`: testes de lógica e garantia do alvo.
- `scripts/check-race-challenges.mjs`: executor dos testes de lógica.
- `scripts/check-race-challenge-play.mjs`: validação no Chrome por teclado e toque.
- `docs/corrida-numeros-etapa-06.md`: este documento.

## Arquivos modificados

- `src/games/corrida-numeros/interaction/numbers.ts`: reserva fixa de cinco coletáveis e disponibilidade do alvo fora da área visível.
- `src/games/corrida-numeros/collection-hud.ts`: feedback de acerto/distrator e destaque do histórico.
- `src/games/corrida-numeros/three/collection-effect.ts`: cor de sucesso reutilizando o efeito existente.
- `src/games/corrida-numeros/scene.ts`: integração do controlador, disponibilidade e feedback no ciclo existente.
- `src/games/corrida-numeros/page.ts`: painel acessível do desafio.
- `dist/styles/corrida-numeros.css`: apresentação e estados responsivos.
- `package.json`: comando específico e inclusão na regressão.
- `README.md`: referência desta etapa.
- Gerados pelo build: `dist/src/games/corrida-numeros/scene.js` e `page.js`.

Não foram modificados o Fut-Letras, o catálogo, os controles, a câmera, a velocidade, a pista ou as regras de colisão dos obstáculos. Nenhuma dependência foi adicionada.

## Executar e testar

```powershell
npm run dev
```

Abrir `http://127.0.0.1:5173/#corrida-numeros`. Ler o alvo e dirigir com setas/A/D ou os botões Esquerda/Direita.

```powershell
npm run check
npm run test:race:challenges
```

O comando específico compila e verifica lógica e jogo real. Para incluir a regressão das etapas 01–05:

```powershell
npm run test:race
```

## Validações

- Alvos válidos entre 1 e 10.
- Seleção reproduzível por semente, bolsas completas e ausência de repetição imediata entre bolsas.
- Distrator não avança índice nem muda o alvo, mesmo após decorrido muito tempo.
- Registro duplicado não conclui o desafio.
- Acerto entra em sucesso; o próximo alvo só começa após o intervalo definido.
- Coleta durante feedback não conclui antecipadamente outro desafio.
- Doze sementes com três mil atualizações cada: alvo disponível e nenhum número visível alterado pela atribuição de um novo alvo.
- Navegador com controles reais: distrator, feedback encorajador e velocidade inalterada; acerto, sucesso, troca de alvo, ausência de repetição e direção durante o feedback.
- Desafio concluído com os botões de toque.
- Painéis e carro sem sobreposição em 1440×900, 768×1024, 390×844, 360×740 e 844×390.
- Recursos constantes em 75 geometrias e quantidade estável de texturas. O orçamento anterior de 150 chamadas de desenho/200 mil triângulos foi mantido.
- Saída da modalidade encerra a atualização da cena. O controlador não cria timers nativos; o feedback usa delta time e é liberado com a cena.
- Console sem erros inesperados nos testes específicos.

## Limitações

Os testes de toque usam emulação do Chrome e não representam medição de FPS em aparelhos físicos. A detecção de contato continua usando os volumes simplificados da Etapa 05. O histórico permanece somente na sessão.

O contador identifica a sequência de desafios dentro da corrida; não cria fases ou progressão. A Etapa 07 não foi iniciada.

## Prévias

- `.qa/corrida-desafio-distrator.png`
- `.qa/corrida-desafio-acerto.png`
- `.qa/corrida-desafio-celular.png`

Resultado final: `npm run test:race` passou com todas as regressões das etapas 01–05 e o fluxo educativo novo. `npm run check` e `npm run test:game` também passaram. Prévias finais em resolução completa: `.qa/corrida-desafios-desktop.png` e `.qa/corrida-desafios-celular.png`.
