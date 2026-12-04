# Corrida dos Números — Etapa 07

## Implementação

O áudio foi acrescentado ao projeto existente em Three.js e TypeScript, sem novas dependências. A corrida visual continua iniciando como nas etapas anteriores, silenciosa até o jogador abrir **Áudio** e pressionar **Iniciar áudio**. Alterar os controles antes disso não cria contexto de áudio nem inicia narração.

`AudioManager` concentra o grafo Web Audio, carregamento dos arquivos, música procedural, motor, efeitos, narração e descarte. `AudioPanel` concentra interface e eventos dos controles. A cena comunica somente eventos reais de coleta, impacto e alteração de desafio, além da velocidade atual. Os sistemas de movimentação, obstáculos, números e desafios não foram modificados.

## Sons e narração

- Arquivos locais: `som/comemoração.mpeg` para acerto e `som/perdeu.mpeg` para erro. O build copia os arquivos para `dist/assets/corrida-numeros/audio/correct.mpeg` e `wrong.mpeg`. São usados trechos curtos, com volume moderado; a comemoração usa o trecho final.
- Motor: dois osciladores com filtro e transições suaves, ajustados pela velocidade existente. Não depende de arquivo externo.
- Música: sequência procedural simples de 16 notas com acompanhamento e repetição, agendada pelo relógio Web Audio. Não é uma composição completa gerada por IA.
- Efeitos gerados: início, aceleração, coleta, acerto, erro, impacto e próximo desafio. Acerto e conclusão compartilham uma reação curta para evitar fanfarras sobrepostas.
- Narração: SpeechSynthesis com preferência por voz pt-BR, alternativa pt quando disponível e idioma solicitado pt-BR. Não foram encontrados arquivos locais de voz. Usa o alvo atual entre 1 e 10. Há uma única fala ativa; a instrução seguinte aguarda o feedback de sucesso e instruções antigas pendentes são substituídas pela mais recente.

Não foram baixados sons. Música e motor diminuem durante a narração. Os osciladores do motor são permanentes durante a sessão; notas e efeitos criam nós somente nos respectivos instantes musicais ou eventos, liberando-os ao terminar.

## Controles e ciclo de vida

O painel oferece volumes independentes de música, motor, efeitos e narração, porcentagens e silêncio global. Alterar um volume não remove o silêncio global. Os controles aceitam mouse, teclado e toque; os campos de volume não acionam a direção do carro.

Ao abrir o painel, a área do cenário se ajusta para manter carro e alvo visíveis. Perda de foco ou ocultação da página suspende o áudio; o retorno retoma a sessão autorizada. Sair da corrida cancela a fala, interrompe fontes, remove listeners, aborta carregamentos e fecha o contexto. Voltar à corrida exige iniciar o áudio novamente, preservando apenas as preferências da sessão da plataforma. Falha de inicialização mostra uma mensagem e mantém a corrida funcionando.

## Arquivos desta etapa

Criados:

- `src/games/corrida-numeros/audio/audio-manager.ts`
- `src/games/corrida-numeros/audio/audio-panel.ts`
- `scripts/check-race-audio.mjs`
- `scripts/check-race-audio-ui.mjs`
- `scripts/check-race-audio-events.mjs`
- `scripts/race-audio-test-support.mjs`
- `docs/corrida-numeros-etapa-07.md`

Modificados:

- `src/games/corrida-numeros/scene.ts`: integração e ciclo de vida.
- `src/games/corrida-numeros/page.ts`: painel.
- `dist/styles/corrida-numeros.css`: apresentação responsiva.
- `dist/src/app.js`: preferências da corrida entre navegações.
- `scripts/build.mjs`: cópia dos dois arquivos locais para a corrida.
- `package.json`: comandos de validação.
- `README.md`: referência desta etapa.
- Saídas compiladas da Corrida dos Números e cópias de áudio em `dist/assets/corrida-numeros/audio`.

O código e o sistema de áudio do Fut-Letras foram preservados.

## Executar e validar

Execute `npm run dev`, abra o endereço informado e entre em `#corrida-numeros`. Abra **Áudio**, pressione **Iniciar áudio** e experimente volumes e silêncio global. Colete o alvo, um número diferente e atinja um obstáculo. Alterne de janela e retorne; saia para o catálogo e entre novamente para conferir o descarte.

Validações automatizadas: `npm run test:race:audio` para áudio; `npm run test:race` para regressão completa da corrida; `npm run check` para TypeScript/sintaxe; `npm run test:game` para regras do Fut-Letras.

Os testes de áudio usam Web Audio real e decodificam ambos os arquivos locais. A síntese de voz é instrumentada para verificar idioma, seleção de voz, ordem, volumes e ausência de sobreposição, sem depender das vozes instaladas na máquina de testes. A integração dirige o carro com controles reais para coletar e colidir, verificando um único efeito por evento. O painel é validado em 1440×900, 768×1024, 390×844, 360×740 e 844×390, incluindo teclado e toque emulado. Também são cobertos silêncio antes do início, retomada, retorno ao jogo, fechamento do contexto e falha de inicialização.

## Limitações

A qualidade e disponibilidade da voz dependem do navegador e das vozes do sistema. A validação automatizada não substitui a audição humana para avaliar conforto musical e timbre. Os testes móveis usam emulação no Chrome; não houve validação em aparelhos físicos nem Safari/iOS. Não há novas fases, pontuação ou tela final. A Etapa 08 não foi iniciada.

## Resultado da validação

`npm run test:race` passou integralmente após a implementação, cobrindo as etapas 01–07. `npm run check` e `npm run test:game` também passaram. A regressão gráfica manteve 75 geometrias, menos de 150 chamadas de desenho e menos de 200 mil triângulos nas resoluções verificadas. Não foram registrados erros de console nos cenários automatizados. As capturas do painel estão em `.qa/corrida-audio-desktop.png` e `.qa/corrida-audio-celular.png`.
