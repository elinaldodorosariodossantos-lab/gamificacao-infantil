# Corrida das Formas — Etapa 10

## Escopo

Auditoria da implementação existente em Three.js/TypeScript. Nenhuma regra de desafio, quantidade de três formas, progressão de velocidade, personagem, forma ou obstáculo foi substituído. Não foram adicionados pontuação, ranking, banco de dados, autenticação ou novas dependências. A página inicial, o roteador e os arquivos-fonte dos outros jogos não foram alterados.

## Falhas reproduzidas e correções

1. **Pausa sem área de toque utilizável.** O botão media 16 × 6 pixels e o painel não tinha posicionamento definido. Foram corrigidos tamanho mínimo, posição e modal nos tamanhos testados, com foco visível e retenção do foco dentro do painel. Os ícones que apareciam como “?” foram corrigidos com entidades HTML.
2. **Retorno invisível após perda de foco.** A retomada por visibilidade podia ocultar o painel mesmo quando a janela ainda estava sem foco. O painel permanece disponível até haver foco ou uma ação de continuar. A pausa limpa entradas pendentes e interrompe áudio/animação; não altera o desafio.
3. **Reinício e descarte.** O reinício da sessão usa um canvas novo, descarta a cena anterior e preserva personagem e preferências de áudio. O descarte registrado pela plataforma acompanha o canvas atual, inclusive depois de reiniciar, evitando deixar uma cena ou contexto sonoro ativo ao retornar à seleção.
4. **Margem entre áudio e personagem.** O teste detectou sobreposição com a região de segurança projetada do personagem. A caixa projetada usada pelo teste inclui uma margem conservadora além dos vértices visíveis; isso foi conferido comparando a projeção com a geometria real. A posição final dos botões respeita também essa margem. Não foram alterados modelos, texturas, câmera ou qualidade da renderização.
5. **Seleção ainda carregando.** A seleção aguardava seus listeners sem bloquear cliques prematuros; bloquear o contêiner inteiro, por outro lado, impedia sair quando o módulo falhava. Agora somente galeria e botão de início aguardam a inicialização. O retorno permanece acessível mesmo com o módulo indisponível.
6. **Perda do contexto 3D durante a pausa.** O modal antigo cobria a mensagem de erro e continha botões sem listeners. O tratamento de falha fecha o modal, desativa a pausa, oculta controles de áudio e mantém o retorno disponível, após descartar os recursos.
7. **Celular pequeno na horizontal.** Em 568 × 320 o desafio cobria o velocímetro. O cabeçalho e o áudio recebem posições compactas nessa orientação, mantendo áreas de toque e a instrução legível.
8. **Redução de movimento.** A flutuação decorativa das formas fica estática quando solicitada, usando a mesma altura na renderização e no contato. Animações/transições de interface respeitam a preferência. A corrida, pulo e mudanças de faixa permanecem funcionais.

O feedback para outra forma orienta a criança a procurar o alvo, sem modificar a contagem ou aplicar penalidade. Não foram feitas trocas de arte nem alterações visuais por preferência.

## Arquivos criados ou alterados

Implementação e correções:
- `src/games/corrida-formas/scene.ts`: ciclo de sessão, foco, reinício, descarte e tratamento de falha.
- `src/games/corrida-formas/session-panel.ts`: controles e foco do painel de pausa existente nesta entrega.
- `src/games/corrida-formas/page.ts`: marcação e ícones do painel.
- `src/games/corrida-formas/character-menu-page.ts` e `character-menu.ts`: disponibilidade dos controles durante carregamento.
- `src/games/corrida-formas/collection-hud.ts`: feedback orientativo para outra forma.
- `src/games/corrida-formas/interaction/collectibles.ts` e `three/collectibles.ts`: altura consistente com movimento reduzido.
- `dist/styles/corrida-formas.css`: áreas de toque, modal, foco e correções de sobreposição.

Validação:
- `scripts/check-shapes-audit.mjs`: executor sequencial dos testes da modalidade, com resultados persistidos.
- `scripts/check-shapes-session.mjs`: plataforma, pausa, retomada, três reinícios, descarte, áudio e retorno.
- `scripts/check-shapes-layout.mjs`: cinco nomes-alvo em oito tamanhos de tela.
- `scripts/check-shapes-loading.mjs`: indisponibilidade do módulo de seleção e perda do contexto gráfico.
- `scripts/check-shapes-collectibles.mjs`: fixture de HUD atualizada e verificação de movimento reduzido.
- `scripts/check-shapes-audio-play.mjs`: espera explícita pela seleção inicializada, diagnóstico do estado ao aguardar animações e distinção entre reabrir uma rota, recarregar a página e contextos sonoros antigos já fechados.
- `package.json`: comando `test:shapes:audit`.
- Este documento.

Os bundles da Corrida das Formas em `dist/src/games/corrida-formas/` são atualizados pelo build. Modelos, texturas, fontes, dependências, limites de DPR e regras de velocidade não foram reduzidos ou substituídos.

## Executar

Com as dependências já instaladas, execute `npm run dev` e abra o endereço local informado. Pela biblioteca, escolha Corrida das Formas, selecione o personagem e pressione Vamos Jogar. O acesso direto a `/#corrida-formas` usa Começar.

Controles: A/D ou setas laterais; W/Cima para pular; S/Baixo para deslizar; P/Esc ou botão para pausar/continuar. Há botões de toque e controles separados de música/efeitos. Pela pausa, Reiniciar começa uma corrida limpa e Personagens usa a seleção existente.

Validação completa: `npm run test:shapes:audit`. O comando compila uma vez, verifica a sintaxe e executa os testes sequencialmente, evitando disputa entre navegadores. Para repetir apenas casos afetados, use por exemplo `node scripts/check-shapes-audit.mjs audio-play layout`; o executor preserva os resultados anteriores e registra o histórico de revalidação. Consulte `.qa/shapes-audit.log` e `.qa/shapes-audit-results.json` para os resultados individuais. As capturas ficam em `.qa/corrida-formas-*.png`.

A auditoria cobre cinco personagens, cinco formas, coleta correta/incorreta/duplicada, conclusão e próxima rodada, velocidade suave e limitada, distribuição e colisões, teclado e toque, pausa/foco, áudio ligado/desligado, três reinícios, retorno, carregamento e descarte. São usados 20/30/60/120 FPS nas simulações e 1280×800, 1024×768, 768×1024, 390×844, 360×740, 844×390, 568×320 e 480×320 na avaliação de layout. Nem todos os testes de navegador usam todos os tamanhos; o teste de layout percorre os oito com os cinco nomes de forma.

## Recursos locais e limites da validação

O fluxo da plataforma foi executado com HTTPS externo bloqueado e os recursos carregados foram conferidos como pertencentes à origem local. Música e efeitos são sintetizados localmente. Com dependências instaladas e o servidor local em execução, a corrida não precisa de serviços externos. Isso não acrescenta cache offline nem instalação por service worker; abrir os módulos diretamente por `file://` não substitui o servidor HTTP local.

A validação usa Chrome e emulação de telas/toque. Safari/iOS, tablets e celulares físicos ainda precisam de conferência de toque, política de áudio, volume e fluidez real. Não foi realizado benchmark de heap prolongado; descarte foi verificado por parada de renderização, contextos sonoros fechados, limpeza de listeners, estabilidade de pools e contadores WebGL. Os testes existentes mantêm o orçamento de até 120 chamadas de desenho e 95 geometrias. Não houve motivo demonstrado para simplificar os modelos.

Os únicos gestos previstos nesta implementação são os botões de toque com Pointer Events; não foi acrescentado um sistema de swipe.

## Resultado final

**17 de 17 testes da Corrida das Formas aprovados**, além de compilação TypeScript/esbuild e verificação de sintaxe. O resultado considera a última execução de cada caso; as tentativas anteriores permanecem no histórico do JSON e no log.

| Teste | Resultado |
| --- | --- |
| `camera` | Aprovado |
| `speed` | Aprovado |
| `obstacles` | Aprovado |
| `collectibles` | Aprovado |
| `challenges` | Aprovado |
| `audio` | Aprovado |
| `characters` | Aprovado |
| `movement` | Aprovado |
| `run` | Aprovado |
| `obstacle-play` | Aprovado |
| `collectible-play` | Aprovado |
| `challenge-play` | Aprovado |
| `audio-play` | Aprovado |
| `session` | Aprovado |
| `layout` | Aprovado |
| `loading` | Aprovado |
| `stage1` | Aprovado |

A bateria inclui os cinco personagens, cinco alvos, teclado/toque, corrida contínua, coletas e colisões reais, conclusão e nova rodada, áudio independente, silêncio total, áudio indisponível, pausa, retomada, três reinícios e recuperação de falhas. As capturas de pausa e corrida também foram inspecionadas visualmente.

Todos os scripts específicos desta modalidade foram executados. A suíte global exclusiva de Fut-Letras/Corrida dos Números não foi rodada integralmente; seus arquivos-fonte não foram alterados. O ambiente disponível é Windows/Chrome, sem Safari ou dispositivos móveis físicos para testes reais.

Nenhuma etapa posterior ou alteração fora desta auditoria foi iniciada.



