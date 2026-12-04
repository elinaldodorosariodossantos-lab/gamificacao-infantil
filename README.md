# Mundo de Jogos — Fut-Letras 3D

Plataforma educacional interativa de gamificação infantil, desenvolvida para transformar a aprendizagem em uma experiência divertida e envolvente por meio de jogos, desafios e atividades educativas que estimulam o raciocínio lógico, a criatividade, a atenção e o desenvolvimento de habilidades cognitivas.

Jogos disponíveis: Fut-Letras, Corrida dos Números e Corrida das Formas. Projeto em HTML, CSS, TypeScript e Three.js.

## Executar

Requer Node.js 22 ou superior. No PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra http://127.0.0.1:5173/#biblioteca ou http://127.0.0.1:5173/#fut-letras. A partida inicial está em http://127.0.0.1:5173/#fut-letras/nivel-1. O comando dev compila antes de servir. Após alterar src, execute npm.cmd run build e recarregue a página. A pasta dist contém o aplicativo pronto para hospedagem estática.

## Como jogar

1. Escolha um nível disponível e ouça a vogal solicitada. A missão também aparece escrita no painel superior.
2. Toque ou clique na bola, arraste até a vogal desejada e solte. A linha e as setas mostram a trajetória prevista. Um toque curto ou arraste cancelado não cobra tentativa.
3. O robô faz uma corrida curta e chuta a mesma bola que estava no campo. A direção e a extensão do arraste influenciam a trajetória e a velocidade. Durante o chute, novas cobranças são bloqueadas.
4. Atingir a vogal solicitada permite entrar no gol. Atingir outra provoca defesa; sair dos alvos, bater na trave ou errar o gol não dá pontos. O resultado depende dos contatos durante o voo, não de uma animação previamente escolhida.
5. Cada erro consome uma das três tentativas. Depois do terceiro erro, a partida encerra e retorna à tela inicial do Fut-Letras (seleção de níveis), após um aviso breve. Não há reinício automático. Entrar novamente inicia uma partida com três tentativas; os níveis já liberados permanecem salvos.
6. Cada acerto dá 10 pontos na partida. As cinco rodadas de cada nível permitem obter três estrelas, aos 2, 4 e 5 acertos. Não existe pontuação geral da plataforma ou ranking.
7. Ao concluir um nível, a tela de conclusão libera o seguinte. O nível 1 solicita A, E, I, O e U nessa ordem. Os níveis 2 e 3 variam a sequência e a posição dos alvos; o terceiro também varia a altura. Os arranjos não se repetem em rodadas consecutivas.

O botão de áudio repete a missão. O botão de som permite silenciar e mantém essa escolha ao navegar entre níveis na mesma sessão. A pausa oferece Continuar jogo, Reiniciar desafio e Voltar aos níveis. Pausar durante o voo congela a simulação; reiniciar não concede pontos e não apaga etapas já concluídas.

## Estado, áudio e persistência

ChallengeManager administra as fases ready, aiming, preparing, flying, feedback, complete e exhausted, com pausa independente. AttemptsManager limita as tentativas; ScoreManager mantém apenas o resultado do nível atual. Cada cobrança tem um identificador e só pode ser resolvida uma vez. Ao esgotar as tentativas, novas cobranças e reinício pelo menu são bloqueados até a saída para a seleção de níveis.

LevelProgression guarda exclusivamente os níveis concluídos em localStorage, na chave fut-letras.progress.v1. O conteúdo é validado e os pré-requisitos são respeitados, inclusive no acesso direto por URL. Se o armazenamento estiver indisponível, o progresso funciona em memória durante a sessão. Pontuação, erros e dados de alunos não são persistidos. Não há banco de dados, Supabase, autenticação, cadastro, ranking, cookies ou envio de resultados a um servidor.

A narração usa SpeechSynthesis, com idioma pt-BR e preferência por uma voz brasileira disponível no dispositivo. Não foram encontradas gravações locais. Os efeitos de apito, chute, defesa, gol e torcida são sintetizados com Web Audio, sem downloads. A ativação dos efeitos respeita o primeiro gesto do jogador; se a narração automática não for permitida, o botão Ouvir a missão e o texto da instrução continuam disponíveis. Falhas ou ausência de voz não interrompem a cena. A fala anterior é cancelada antes de outra, e a transição aguarda o feedback falado, com limite para não travar em serviços de voz que não informem o término.

Referências das APIs utilizadas: https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture e https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis.

## Arquitetura

A plataforma existente não usa React; sua arquitetura foi preservada. A interface HTML/TypeScript representa o estado e envia ações aos controladores. O mesmo mountScene/Three.js é reutilizado na seleção e na partida. Nenhum motor de física adicional foi instalado.

### Módulos criados nesta entrega

- src/games/fut-letras/match-controller.ts: coordenação entre domínio, HUD, modelos, entrada e resultados.
- src/games/fut-letras/hud.ts: atualização da missão, indicadores, pausa e conclusão.
- src/games/fut-letras/domain/game-state.ts: estados e resultados tipados.
- src/games/fut-letras/domain/challenge.ts: rodadas e proteção contra contabilização duplicada.
- src/games/fut-letras/domain/attempts.ts: três tentativas e restauração por desafio.
- src/games/fut-letras/domain/score.ts: pontos, acertos e estrelas do nível atual.
- src/games/fut-letras/domain/rounds.ts: sequência e arranjos dos alvos por nível/rodada.
- src/games/fut-letras/domain/progression.ts: pré-requisitos e persistência local validada.
- src/games/fut-letras/interaction/shot-controller.ts: Pointer Events, captura, cancelamento, mira e intensidade.
- src/games/fut-letras/interaction/ball-movement.ts: velocidade, gravidade e posição da trajetória em função do tempo.
- src/games/fut-letras/interaction/target-collision.ts: interseções contínuas e traves.
- src/games/fut-letras/interaction/character-animation.ts: corrida, preparação, chute, comemoração e recuperação do robô existente.
- src/games/fut-letras/interaction/goalkeeper-controller.ts: leitura da trajetória, saltos, defesas altas/baixas e recuperação do goleiro existente.
- src/games/fut-letras/interaction/audio-controller.ts: narração e efeitos com descarte dos recursos de áudio.
- src/games/fut-letras/interaction/effects.ts: reação da rede, partículas e comemoração da torcida.
- dist/styles/fut-match.css: HUD, mira, pausa e conclusão responsivos.
- scripts/browser-session.mjs e scripts/check-play.mjs: testes por entrada real de mouse/toque no Chrome.
- scripts/check-game.mjs e scripts/game-tests.ts: testes das regras e da física, executados com esbuild já instalado.

### Arquivos modificados nesta entrega

- src/games/fut-letras/scene.ts: integração do controlador, ciclo de atualização, recuperação gráfica e descarte.
- src/games/fut-letras/match-page.ts: HUD funcional no lugar da interface de preparação.
- src/games/fut-letras/match-config.ts: bola na marca do pênalti, robô atrás dela e alvos distribuídos conforme a referência.
- src/games/fut-letras/page.ts, navigation.ts e levels.ts: acesso aos três níveis e progresso atual na seleção.
- src/games/fut-letras/three/character.ts: orientação para o gol e uniforme com número nas costas.
- src/games/fut-letras/three/targets.ts: feedback visual dos contatos e atualização das áreas de colisão.
- src/games/fut-letras/three/ball.ts: acabamento das normais dos painéis da bola.
- src/games/fut-letras/three/stadium.ts: marca Fut-Letras nas bandeiras e placas.
- dist/src/app.js: uma instância de progressão e preferências de áudio, compartilhadas entre as rotas.
- dist/index.html: folha de estilos da partida.
- scripts/build.mjs: saída do módulo de persistência compartilhado.
- scripts/check-ui.mjs: regressões da biblioteca, seleção, partida e rotas protegidas.
- package.json: comandos de testes do domínio e da interação.
- dist/src/games/fut-letras/*.js e domain/progression.js: saídas compiladas, não editar manualmente.
- README.md: esta documentação.

Foram reutilizados campo, estádio, torcida instanciada, iluminação, câmera responsiva, bola, gol, goleiro, robô articulado, alvos, sistema de descarte, ícones, fonte Baloo 2, ilustrações e infraestrutura da biblioteca. Dependências mantidas: Three.js 0.187.0; TypeScript, esbuild e @types/three no desenvolvimento. Nenhuma dependência nova foi acrescentada.

## Física e desempenho

A bola segue uma equação balística com velocidade inicial e gravidade. O teste contínuo de segmento contra esferas expandidas pelo raio da bola identifica o primeiro alvo tocado, inclusive em passos maiores. O goleiro prevê a interseção da trajetória para preparar o movimento; a concessão do gol ainda depende do contato real com a vogal solicitada e da entrada na rede. Traves usam volumes amostrados, e rede/gramado produzem rebotes simplificados. Não é uma simulação de corpos rígidos completa.

A mira utiliza geometria dinâmica e setas instanciadas. Arquibancadas e torcida mantêm instancing. A resolução do renderer é limitada, e a animação usa requestAnimationFrame com limite de 30 FPS. Respeitar movimento reduzido suspende animações decorativas e partículas; a trajetória funcional continua visível. A simulação não avança com a pausa, com a aba oculta ou com o canvas fora da tela.

Ao sair, são removidos listeners de ponteiro, captura, teclado, voz, observadores e callbacks; áudio e renderer são encerrados; geometrias, materiais, texturas, instâncias, sombras e buffers são liberados. A recuperação de contexto reconstrói a cena no nível correto. O descarte é verificado nos testes por contadores do renderer.

## Testes

```powershell
npm.cmd test
```

Comandos individuais:

- npm.cmd run check: TypeScript estrito e sintaxe dos módulos gerados.
- npm.cmd run test:game: trajetória, colisões, traves, três tentativas, proteção contra duplicação, reinício, pontos, estrelas, progressão e armazenamento inválido/indisponível.
- npm.cmd run test:ui: biblioteca sem categorias, bloqueios, navegação, objetos, enquadramento em 360–1440 px e 844×390, recuperação do contexto e limpeza de recursos.
- npm.cmd run test:play: cobranças com mouse e toque, vogais incorretas provocando defesa, chute para fora, cancelamento, pausa durante o voo, reinício, três erros, 15 acertos nos três níveis, pontuação, estrelas, desbloqueio e recarga com progresso salvo.

Os testes usam Chrome local no Windows, em modo headless; CHROME_PATH permite indicar outro executável. Os testes de interação enviam eventos de entrada pelo navegador, sem chamar uma função de acerto ou alterar o resultado do jogo. Incluem o retorno à seleção no terceiro erro e uma nova partida com três tentativas. A voz é substituída por um serviço de teste para conferir texto/idioma e término sem depender das vozes instaladas. A audição real da voz e dos efeitos deve ser conferida manualmente no dispositivo.

Capturas em .qa: fut-interacao-inicial.png, fut-interacao-mira.png, fut-interacao-gol.png, fut-interacao-celular.png e fut-interacao-conclusao.png. Essas capturas são artefatos de QA, não imagens usadas para simular o jogo.

## Correções e limites da validação

Durante a integração foram corrigidos o acesso a estado antes da inicialização da cena, a simulação de voz nos testes, o tratamento de falhas de áudio, a colisão lateral da rede, a postura para defesa de cobranças baixas, a proteção das rotas bloqueadas e a indicação da rodada durante o feedback. Os testes também verificam que uma cobrança não é registrada duas vezes e que encerrar uma partida não apaga os níveis já liberados.

A validação automatizada cobre Chrome com resoluções e toque simulados. Não foram realizados testes em celulares Android ou tablets físicos, nem benchmark de FPS em hardware real. A qualidade e a disponibilidade das vozes dependem do navegador e do dispositivo.

As imagens decorativas locais e seus prompts estão em dist/assets/fut-letras e dist/assets/library; as licenças estão em dist/assets/licenses. A arena da partida é Three.js real, sem uma imagem estática substituindo campo, personagens ou bola.

A implementação está no projeto local. A publicação permanece pendente da autorização anteriormente solicitada, após o bloqueio da revisão automática para alterações em produção. Nenhuma alteração foi publicada nesta entrega.

## Reformulação dos personagens e placas

O goleiro e o robô foram remodelados preservando os grupos de articulação usados pelas animações. O goleiro possui rosto com olhos, íris, pupilas e reflexos, mechas de cabelo modeladas, uniforme com gola e número, luvas com dedos, meias e chuteiras. O robô possui capacete arredondado, viseira, módulos laterais, painéis e ventilação traseira, número legível no uniforme e peças curvas nas articulações.

O módulo three/sculpt.ts centraliza as superfícies físicas e as formas. As peças estáticas são agrupadas por material dentro de cada articulação para reduzir chamadas de desenho. Os detalhes pequenos usam menos subdivisões do que rostos e silhuetas principais. three/studio.ts gera reflexos de estúdio localmente com os recursos do Three.js, libera seu mapa ao desmontar e não baixa HDR externo. A iluminação, o gramado e os reflexos foram ajustados junto com os modelos.

A barra de anúncios usa uma imagem real como textura, sem os pequenos textos Fut-Letras anteriores. O arquivo provisório é dist/assets/fut-letras/advertising.svg, um painel neutro sem marca. Para usar sua imagem depois:

1. Coloque o arquivo em dist/assets/fut-letras, por exemplo anuncio.png.
2. Em src/games/fut-letras/advertising.ts, altere imageUrl para ./assets/fut-letras/anuncio.png.
3. Execute npm.cmd run build e recarregue a página.

Proporção recomendada da arte: 4:1, por exemplo 1200 × 300 pixels. A mesma imagem é repetida nas placas. Não há formulário de envio ou dependência de serviço externo.

Arquivos principais desta alteração: three/goalkeeper.ts, three/character.ts, three/sculpt.ts (novo), three/studio.ts (novo), three/field.ts, three/stadium.ts, scene.ts, advertising.ts (novo), dist/assets/fut-letras/advertising.svg (novo), domain/game-state.ts, domain/challenge.ts, match-controller.ts, hud.ts, scripts/game-tests.ts e scripts/check-play.mjs. O README e as saídas compiladas também foram atualizados.

A mira usa o mesmo plano dos alvos. O contato com a vogal solicitada confirma o acerto imediatamente; uma colisao posterior com a trave ou o chao nao anula os pontos. A regressao inclui o alvo I baixo em diferentes forcas e pontos internos do disco.

A Corrida dos Números possui um ambiente 3D inicial independente. Consulte [a documentação da Etapa 01](docs/corrida-numeros-etapa-01.md) para arquitetura, arquivos, execução e testes. Acesse `#corrida-numeros` ou use o cartão do catálogo. Comando de validação: `npm run test:race`.

A [Etapa 02 da Corrida dos Números](docs/corrida-numeros-etapa-02.md) acrescenta somente controles laterais, animações e acompanhamento de câmera ao cenário existente. Use setas/A/D ou mantenha os botões Esquerda/Direita pressionados. `npm run test:race` valida agora a lógica do movimento, a regressão visual e os controles no navegador.

A [Etapa 03 da Corrida dos Números](docs/corrida-numeros-etapa-03.md) acrescenta movimento contínuo do circuito e do cenário, velocidade automática de 45 a 100 km/h, desaceleração ao perder foco e velocímetro responsivo. Reaproveita integralmente a geometria do circuito fechado. `npm run test:race` inclui agora a velocidade, a continuidade e a estabilidade dos recursos gráficos.

A [Etapa 04 da Corrida dos Números](docs/corrida-numeros-etapa-04.md) acrescenta cones, barreiras e caixas reutilizáveis, distribuição por três faixas com caminho livre, colisões contínuas e reação visual com redução temporária de velocidade. A dificuldade cresce gradualmente sem fases. Validação específica: `npm run test:race:obstacles`.

A [Etapa 05 da Corrida dos Números](docs/corrida-numeros-etapa-05.md) acrescenta números 3D de 1 a 10, flutuação, giro, coleta com efeito próprio e painel com último valor/histórico da sessão. A distribuição respeita o espaço dos obstáculos e reutiliza uma reserva fixa de modelos. Validação específica: `npm run test:race:numbers`.

A [Etapa 06 da Corrida dos Números](docs/corrida-numeros-etapa-06.md) acrescenta uma sequência de desafios com alvo de 1 a 10, distratores sem penalização e feedback de sucesso antes do próximo alvo. A disponibilidade do alvo é garantida no pool existente sem trocar números já visíveis. Validação específica: `npm run test:race:challenges`.

A [Etapa 07 da Corrida dos Números](docs/corrida-numeros-etapa-07.md) acrescenta áudio iniciado explicitamente, motor por velocidade, música procedural, efeitos locais e gerados, narração pt-BR e painel de volumes/silêncio global. Validação específica: `npm run test:race:audio`.

A [Etapa 09 da Corrida dos Números](docs/corrida-numeros-etapa-09.md) acrescenta largada 3–2–1, câmera com ajuste suave pela velocidade, acabamento dos efeitos e componente visual de chegada. A chegada aguarda o evento real da Etapa 08, ainda ausente. Validação específica: `npm run test:race:polish`.

A [Etapa 10 — relatório de estabilização](docs/corrida-numeros-etapa-10.md) registra a auditoria, testes, correções localizadas de interface/sombras e redução de leituras de layout por quadro. Validação específica: `npm run test:race:audit`. A progressão da Etapa 08 permanece ausente.

A [modalidade por níveis da Corrida dos Números](docs/corrida-numeros-niveis.md) substitui a corrida infinita por três níveis de 60/80/100 km/h: colete os dez números diferentes para vencer; duas colisões encerram a partida. Inclui desbloqueio independente, placas e buracos, vitória e reinício.

A seleção dos níveis inclui agora uma garagem 3D animada com carros azul, vermelho, rosa e lilás. A cor escolhida fica salva e acompanha o jogador na corrida. Validação específica: `npm run test:race:garage`.

Os [menus da Corrida dos Números](docs/corrida-numeros-menu.md) agora separam a escolha do carro da seleção de níveis: **Vamos Jogar!** abre os três cartões de níveis, com visual baseado nas referências fornecidas. Validação: `npm run test:race:menu`.

O [Circuito Turbo](docs/corrida-numeros-circuito-turbo.md) atualiza o ambiente 3D da corrida conforme a referência: arquibancada, torcida, torre, pneus, cercas, balão e texturas locais. Validação: `npm run test:race:scenery`.

O circuito da corrida foi ampliado para aproximadamente **822 metros**, com oito tipos de obstáculos, incluindo pneus na pista, óleo e cavaletes. Consulte [as regras e testes](docs/corrida-numeros-niveis.md). Validação: `npm run test:race:expansion`.

A corrida agora distribui os [dez números por todo o percurso](docs/corrida-numeros-percurso.md) e exige cruzar a linha de chegada com 10/10. Inclui distância/progresso, mensagem de faltantes e maior densidade de obstáculos. Validação: `npm run test:race:course`.

A [Corrida das Formas — Etapa 01](docs/corrida-formas-etapa-01.md) acrescenta um parque 3D estático, pista de três faixas, câmera em terceira pessoa e robô temporário, em módulos independentes. Abra pelo cartão na biblioteca ou por `#corrida-formas`. Validação: `npm run test:shapes`. Sem controles, pista em movimento, obstáculos, coletáveis ou áudio nesta etapa.

A [Etapa 02 da Corrida das Formas](docs/corrida-formas-etapa-02.md) adiciona a escolha entre cinco personagens 3D originais antes de entrar no cenário. A biblioteca abre `#corrida-formas/personagens`; Vamos Jogar preserva a rota `#corrida-formas` e usa a escolha salva localmente. Validação: `npm run test:shapes:characters`.

A [Etapa 03 da Corrida das Formas](docs/corrida-formas-etapa-03.md) adiciona troca discreta de faixa (A/D ou setas), pulo (W/Cima), deslize (S/Baixo), quatro botões grandes e animações temporárias compartilhadas pelos cinco personagens. A pista continua parada. Validação: `npm run test:shapes:movement`.

A [Etapa 04 da Corrida das Formas](docs/corrida-formas-etapa-04.md) adiciona corrida contínua com pista/cidade recicladas, saída suave, ritmo inicial de 14,4 km/h por 8 segundos e aceleração gradual até 36 km/h. Vamos Jogar inicia pela seleção; acesso direto pede Começar. Validação: `npm run test:shapes:run`.

O [acabamento dos personagens da Corrida das Formas](docs/corrida-formas-personagens.md) refaz os cinco modelos 3D com rostos expressivos, mechas de cabelo, mãos, roupas e tênis detalhados, usando a mesma fábrica na seleção e na corrida.

A [seleção da Corrida das Formas conforme a referência](docs/corrida-formas-selecao-referencia.md) usa artes locais com acabamento 3D, fundo de circuito e cartões coloridos com destaque dourado. O registro inclui arquivos, ferramenta e prompts das artes.

A [Etapa 05 da Corrida das Formas](docs/corrida-formas-etapa-05.md) adiciona barreiras para pular, passagens para deslizar e bloqueios para desviar. Usa seis posições recicladas, colisão contínua e recuperação breve sem vidas ou fim de jogo. Validação: `npm run test:shapes:obstacles`.

A [Etapa 06 da Corrida das Formas](docs/corrida-formas-etapa-06.md) adiciona cinco formas 3D coletáveis, distribuição com distância dos obstáculos, efeito de coleta e indicador com ícone e nome da última forma. Validação: `npm run test:shapes:collectibles`.

## Acesso simultaneo em varios dispositivos

Cada dispositivo executa sua propria partida. Progresso e preferencias ficam no navegador utilizado; nao existe sincronizacao de partidas entre aparelhos.

- Site publicado: abra o mesmo endereco publico da Vercel em cada aparelho.
- Na mesma rede Wi-Fi: execute `npm run dev` no computador e abra, no celular ou tablet, o endereco `Mesma rede Wi-Fi` impresso no terminal. Mantenha o computador e o servidor ligados.
- `localhost` e `127.0.0.1` acessam apenas o proprio aparelho. Use o IP de rede do computador nos outros dispositivos.
- Caso o Windows solicite acesso de rede ao Node.js, permita na rede privada usada para os testes. Algumas redes de visitantes isolam os aparelhos; nesse caso use o site publicado.
- Para limitar a previa novamente ao computador, defina `HOST=127.0.0.1` antes de executar o servidor.
