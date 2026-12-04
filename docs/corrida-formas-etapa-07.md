# Corrida das Formas — Etapa 07

## Comportamento

Cada rodada pede três unidades de uma das cinco formas existentes. O painel exibe instrução curta, ícone grande, três indicadores visuais e a contagem de 0 de 3 até 3 de 3. Uma coleta diferente continua registrada pelo sistema anterior, mas não altera o desafio nem recompensa a velocidade. Não há penalização por escolher outra forma.

Cada acerto destaca o painel e mostra “Muito bem!”. Ao terceiro acerto, “Desafio concluído! Muito bem!” permanece por 1,6 segundo de corrida. O percurso continua e depois começa outra rodada, com alvo diferente e progresso zerado. Coletas durante essa breve celebração não contam para a próxima rodada. A escolha usa uma sacola embaralhada com os cinco alvos, evitando repetição consecutiva. Eventos duplicados de coleta não repetem o progresso.

O indicador da última forma da Etapa 06 permanece. O aviso de colisão tem prioridade sobre mensagens de coleta e desafio. Os tempos de feedback e a corrida pausam quando a página perde foco.

## Distribuição e acessibilidade

O mesmo pool de seis formas continua em uso, com a mesma detecção de contato e desaparecimento. Formas-alvo alternam com distrações ao planejar novos objetos. No início, a primeira forma é o alvo e fica na faixa central. Ao trocar de desafio, somente posições futuras a pelo menos 80 metros recebem a nova sequência; formas próximas não mudam diante do jogador. Se não existir posição distante disponível, o próximo objeto reciclado será o alvo.

A distribuição preserva as margens anteriores: pelo menos 8 metros dos obstáculos e 20 metros entre coletáveis, com escolha de faixas compatível com os obstáculos próximos. Cada obstáculo ocupa apenas uma faixa, mantendo duas livres. Não foram adicionados obstáculos, personagens, meshes ou materiais.

## Velocidade

`ShapesRunSpeed` continua sendo o único controlador. Mantém saída suave, velocidade inicial de 4 m/s (14,4 km/h), aceleração temporal de 0,08 m/s² após o período confortável e limite de 10 m/s (36 km/h).

Cada coleta correta aumenta o bônus desejado em 0,35 m/s (1,26 km/h). Esse bônus entra gradualmente com resposta exponencial de 0,5/s, sem salto instantâneo de velocidade. A velocidade final é limitada a 10 m/s. O mesmo valor controla pista, cenário, obstáculos e formas. A distância é integrada analiticamente, inclusive ao atingir o limite, para manter consistência entre taxas de quadros. Coletas erradas, repetidas ou durante a celebração não concedem bônus.

## Arquivos

Criados:
- `src/games/corrida-formas/interaction/challenges.ts`: alvo, progresso, conclusão e próxima rodada.
- `src/games/corrida-formas/challenge-hud.ts`: painel, progresso e feedback.
- `src/games/corrida-formas/shape-icon.ts`: ícones reutilizados pelo desafio e pelo indicador anterior.
- `scripts/check-shapes-challenges.mjs`: regras, velocidade e simulações de trajetos.
- `scripts/check-shapes-challenge-play.mjs`: rodada completa pelos controles reais no navegador e responsividade.
- Este documento.

Modificados:
- `src/games/corrida-formas/interaction/collectibles.ts`: sequência de alvos/distrações e preparação de posições futuras.
- `src/games/corrida-formas/interaction/speed.ts`: bônus suave por acerto no controlador existente.
- `src/games/corrida-formas/scene.ts`: conexão entre coleta, desafio, painel e velocidade.
- `src/games/corrida-formas/page.ts`: elementos acessíveis do painel.
- `src/games/corrida-formas/collection-hud.ts`: uso do ícone compartilhado.
- `dist/styles/corrida-formas.css`: painel e feedback responsivos, com área livre para os controles.
- `package.json`: comando de validação.
- Bundles de `dist/src/games/corrida-formas/` gerados pelo build.

Não houve alteração na página inicial, navegação, Fut-Letras ou Corrida dos Números. Não foram adicionados áudio, pontuação, ranking, banco de dados ou dependências.

## Executar e testar

Execute `npm run dev`, abra Corrida das Formas na biblioteca, escolha um personagem e pressione Vamos Jogar. Também é possível abrir `/#corrida-formas` e pressionar Começar.

Observe o ícone-alvo. Colete uma forma diferente e confira que a contagem não aumenta. Colete três formas iguais ao alvo, confira o destaque a cada acerto e a conclusão em 3 de 3. Aguarde a troca de alvo e confirme que ele aparece adiante. Pulo, deslize e desvios continuam disponíveis pelas setas/A/D/W/S e pelos quatro botões grandes.

Execute `npm run test:shapes:challenges` para compilar e validar regras, integração, obstáculos, coleta, velocidade e painel no navegador. A simulação usa os controles e o movimento reais para percorrer 16 trajetos de 300 segundos, coletando formas e desviando dos obstáculos. As regras dos cinco alvos são verificadas em 24 sementes, durante 20 rodadas por semente. A velocidade com bônus é comparada a 20, 30, 60 e 120 FPS.

O teste visual usa computador, tablet, celular e orientação horizontal: 1280×800, 1024×768, 768×1024, 390×844, 360×740 e 844×390. Ele conduz uma rodada pelos botões do jogo, verifica 1/3, 2/3, 3/3, distrações, mensagem, próxima rodada, alvo adiante, pausa/retomada, descarte e console.

Emulação não substitui a conferência de fluidez e toque em dispositivos físicos. Esta etapa não inicia a Etapa 08.

## Resultados da validação

- Compilação TypeScript/esbuild e verificação de sintaxe aprovadas.
- Cinco tipos de alvo testados em 480 rodadas de regras: distrações não contam, duplicatas não contam, conclusão exige três acertos e o alvo seguinte é diferente.
- Velocidade com bônus comparada a 20/30/60/120 FPS: sem salto ao conceder bônus, aceleração suave, distância equivalente e limite de 36 km/h preservado.
- Dezesseis percursos de 300 segundos com os controles e a movimentação reais: desafios concluídos e nenhum impacto, mantendo pelo menos 8 metros entre formas e obstáculos.
- Reposição do alvo aprovada mesmo quando não há formas distantes disponíveis; objetos próximos não mudam de tipo.
- No Chrome, uma rodada completa passou por 1/3, 2/3 e 3/3, exibiu conclusão e iniciou outro alvo adiante. Distrações não concederam aceleração. Recursos permaneceram estáveis e o console ficou sem erros.
- Painel e controles conferidos em seis resoluções, sem sobreposição com retorno, velocidade, último coletável ou botões.
- Regressão dos controles aprovada: teclado sem repetição, limites laterais, pulo, aterrissagem, deslize, toque/cancelamento, foco e câmera em seis resoluções.
- Regressão visual dos obstáculos aprovada: impacto real, recuperação, continuidade, ausência de penalização repetida pelo mesmo objeto e controles após a colisão.

A automação do Chrome teve uma interrupção de comunicação em uma execução inicial; a repetição completa passou. Os testes em dispositivos móveis usam emulação, e não aparelhos físicos.
- Biblioteca, retorno, descarte/reabertura e compatibilidade da prévia anterior também passaram na regressão em seis resoluções.
