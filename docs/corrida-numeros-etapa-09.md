# Corrida dos Números — Etapa 09

## Estado encontrado

O projeto usa Three.js, TypeScript e esbuild, sem React/R3F. Estavam implementadas as etapas 01–07: cenário, direção lateral, circuito em movimento, velocidade, obstáculos, colisões, números 1–10, desafios e áudio modular. Não foi encontrada implementação da Etapa 08 ou evento de conclusão de nível. Não foram adicionadas regras de vitória, progressão ou pontuação.

## Acabamentos

A cena começa com o carro parado sobre a pista e uma contagem grande de 3, 2, 1. O relógio `RaceStart` usa delta time e congela ao perder foco; a direção, velocidade e deslocamento da pista só são atualizados após a largada. A mensagem CORRIDA! permanece brevemente. O evento `race-started` é emitido uma única vez por montagem.

O som existente de início acompanha a largada quando o áudio já foi autorizado pelo jogador. Se o áudio for ativado posteriormente, o comportamento da Etapa 07 permanece. Não há reprodução automática antes de consentimento. A contagem permanece visual e silenciosa até essa autorização; não foi acrescentado outro sistema de áudio.

A câmera preserva o acompanhamento lateral suave e os enquadramentos de retrato/paisagem. O campo de visão aumenta apenas dois graus, interpolados conforme a velocidade, para reforçar o deslocamento sem esconder obstáculos. Um brilho discreto nas bordas e um destaque no velocímetro indicam velocidade elevada/máxima. A preferência por redução de movimento remove o efeito lateral.

O efeito de coleta existente recebeu partículas um pouco mais legíveis e expansão do anel. O feedback correto ganhou destaque dourado; o incorreto mantém mensagem curta, sem parar a corrida. O impacto reutiliza integralmente sua animação, recuperação e proteção contra duplicação. Não há um sistema paralelo de colisões ou coleta.

## Chegada e dependência da Etapa 08

`FinishPresentation` e `finishMarkup` fornecem cartão de chegada com bandeira quadriculada, comemoração e doze partículas CSS reutilizáveis. `show(completionId)` ignora chamadas consecutivas com o mesmo identificador. `update(delta)` controla a duração; `dispose()` encerra a apresentação. O componente não cria áudio, não decide vitória e não modifica a corrida.

O cartão permanece oculto no jogo. A integração final deve ser feita com o evento real de conclusão de nível quando a Etapa 08 existir. A captura de chegada é uma demonstração isolada no teste, não uma condição de vitória adicionada ao jogo.

## Arquivos

Criados:

- `src/games/corrida-numeros/interaction/race-start.ts`
- `src/games/corrida-numeros/finish-presentation.ts`
- `scripts/check-race-polish.mjs`
- `docs/corrida-numeros-etapa-09.md`

Modificados:

- `src/games/corrida-numeros/scene.ts`: integração da largada e apresentação da velocidade.
- `src/games/corrida-numeros/page.ts`: contagem e chegada oculta.
- `src/games/corrida-numeros/three/camera.ts`: campo de visão por velocidade.
- `src/games/corrida-numeros/three/collection-effect.ts`: acabamento do efeito existente.
- `src/games/corrida-numeros/audio/audio-manager.ts`: início autorizado sincronizado à largada.
- `dist/styles/corrida-numeros.css`: apresentação e responsividade.
- Scripts de navegador `check-race*.mjs` que iniciam a condução: aguardam a nova largada antes das verificações anteriores.
- `package.json`, `README.md` e saídas compiladas da corrida.

Nenhum código do Fut-Letras foi alterado. Não foram adicionadas dependências ou recursos de rede.

## Executar e validar

Execute `npm run dev`, abra o endereço informado e acesse `#corrida-numeros`. Observe a contagem e tente virar antes da largada. Confira o movimento após CORRIDA!, a visibilidade dos números, as coletas correta/incorreta, o impacto e os volumes do painel Áudio. A chegada não aparece durante a partida enquanto não existir conclusão real de nível.

`npm run test:race:polish` verifica a contagem a 30/60/120/144 FPS, congelamento sem foco, posição e velocidade antes da largada, emissão única do início, áudio autorizado sincronizado, câmera e orçamento gráfico em cinco proporções, além da chegada isolada sem progressão. `npm run test:race` inclui a regressão das etapas anteriores. `npm run check` verifica TypeScript e sintaxe; `npm run test:game` verifica as regras do Fut-Letras.

Capturas: `.qa/corrida-largada.png`, `.qa/corrida-etapa09-1440x900.png`, `.qa/corrida-etapa09-768x1024.png`, `.qa/corrida-etapa09-390x844.png`, `.qa/corrida-etapa09-360x740.png`, `.qa/corrida-etapa09-844x390.png` e `.qa/corrida-chegada-componente.png`.

## Limitações

A chegada depende da futura integração com a Etapa 08. A validação móvel usa emulação no Chrome, não aparelhos físicos. A disponibilidade da voz segue dependendo do navegador. A Etapa 10 não foi iniciada.

Os testes de navegador adaptados são `scripts/check-race.mjs`, `scripts/check-race-scroll.mjs`, `scripts/check-race-obstacle-play.mjs`, `scripts/check-race-number-play.mjs`, `scripts/check-race-challenge-play.mjs`, `scripts/check-race-audio-ui.mjs` e `scripts/check-race-audio-events.mjs`. Seus critérios anteriores foram mantidos; apenas aguardam a fase de corrida antes de dirigir.

## Resultados

Passaram TypeScript/sintaxe (`npm run check`), regras do Fut-Letras (`npm run test:game`) e as verificações de movimento, velocidade, renderização, controles, rolagem, obstáculos, coletas, desafios e áudio. O novo `check-race-polish.mjs` passou, inclusive após a regressão. Foram mantidas 75 geometrias e o orçamento de menos de 150 chamadas de desenho e 200 mil triângulos nas telas verificadas; não foram registrados erros de console.

Na execução da suíte, o teste de eventos de áudio inicialmente contou uma coleta intermediária durante a troca de faixa junto com a coleta escolhida. A instrumentação foi corrigida para delimitar os efeitos por evento real de coleta. O teste foi repetido e passou, assim como o teste final de acabamento. Não foi necessário alterar o comportamento das coletas para corrigir essa verificação.
