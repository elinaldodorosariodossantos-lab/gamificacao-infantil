# Corrida das Formas — corrida infinita

## Comportamento atualizado

A corrida começa em 40 km/h e acelera continuamente em 0,12 m/s² (0,432 km/h por segundo). Não há linha de chegada nem limite fixo de velocidade. A corrida termina na segunda colisão: a primeira mantém o jogo ativo, apresenta o impacto e direciona o personagem para uma faixa livre. Um mesmo obstáculo não causa penalizações repetidas.

Círculos, quadrados, triângulos, retângulos e losangos aparecem em trilhas na pista e nos tetos dos trens. O painel mostra apenas uma forma-alvo grande como indicação visual e o progresso da rodada (0 / 5 até 4 / 5). Ao completar a quinta coleta correta, o progresso volta a 0 / 5 com outro alvo. Somente a forma correspondente aumenta o contador; cada rodada exige cinco acertos antes de selecionar outra forma, sem repetição imediata e com as cinco formas contempladas por ciclo. Coletas diferentes não alteram o alvo nem o total, mas contam como erro. Os erros são acumulados durante toda a corrida, inclusive entre rodadas. Na terceira coleta incorreta, a corrida termina com o motivo indicado e a opção de jogar novamente. Três ícones de erro ficam separados dos dois corações de colisão. Reiniciar zera os dois tipos de penalização. Não há pontuação nem ranking.

Os trens acessíveis têm rampa de subida de 12 m, teto de 18 m e rampa de descida de 12 m. O personagem sobe quando está alinhado à rampa, pode pular no teto e pode descer ou sair lateralmente com queda e aterrissagem. Entrar pela lateral ao nível do chão não transporta o personagem para o teto. Descer normalmente não conta como colisão.

O percurso recicla 14 obstáculos e 36 coletáveis, com intervalo longitudinal mínimo de 14 m entre formas (antes 6 m). No teto de cada trem há uma forma central, evitando sequências apertadas. Há barreiras para pular, estruturas para deslizar, trens curtos e trens com rampas. O espaçamento considera a extensão inteira de cada obstáculo e a velocidade atual. Duas faixas permanecem livres em cada fileira. As trilhas de formas no chão respeitam os espaços entre obstáculos; as formas elevadas acompanham os tetos.

A câmera acompanha suavemente a altura do percurso, e a cadência dos passos acompanha a velocidade. Os cinco personagens, teclado, botões, gestos, pausa e preferências independentes de música e efeitos foram preservados. Ao perder, o áudio é interrompido e a tela oferece reinício ou seleção de personagem. O reinício restaura 40 km/h, duas chances e contador zerado.

## Arquivos desta alteração

Na pasta `src/games/corrida-formas/`:

- Criados: `route-rules.ts`, `endless-hud.ts` e `target.ts`.
- Alterados: `page.ts`, `scene.ts`, `obstacle-feedback.ts`.
- Lógica: `interaction/speed.ts`, `interaction/movement.ts`, `interaction/obstacles.ts`, `interaction/collectibles.ts`.
- Cena: `three/obstacles.ts`, `three/collectibles.ts`, `three/camera.ts`, `three/scenery.ts`, `three/runner-animation.ts`.
- Áudio: `audio/audio-manager.ts`.

Também foram atualizados `dist/styles/corrida-formas.css`, o pacote compilado de Corrida das Formas e os comandos de teste em `package.json`. Os outros jogos e a navegação da plataforma não foram alterados nesta implementação.

Testes criados: `scripts/check-shapes-endless.mjs`, `scripts/check-shapes-endless-play.mjs` e `scripts/check-shapes-endless-layout.mjs`. Atualizados: `scripts/check-shapes-audit.mjs` e `scripts/check-shapes-urban-play.mjs`. Os testes históricos de rodadas com forma-alvo permanecem no repositório, mas a suíte ativa agora valida as regras infinitas solicitadas.

## Execução e validação

Execute `npm run dev` e abra `http://127.0.0.1:5173/#corrida-formas/personagens`. Escolha um personagem e inicie. Use A/D ou setas laterais, W/seta acima para pular e S/seta abaixo para deslizar. Em dispositivos móveis, use os quatro botões ou gestos na pista.

Confira o início em 40 km/h, o aumento gradual, o contador de acertos das cinco formas, a subida alinhada às rampas e a coleta no teto. O ícone grande indica o alvo: uma forma diferente não conta; um acerto soma uma unidade ao total e ao progresso de 0 / 5; somente ao completar cinco o ícone muda. Verifique os cinco alvos. Provoque duas colisões com obstáculos distintos: a primeira permite continuar; a segunda apresenta a derrota. Reinicie e confirme que o contador e as chances foram restaurados.

Comandos automatizados:

- `npm run test:shapes:endless`: compilação, sintaxe, simulação e fluxo real no navegador.
- `npm run test:shapes:audit`: auditoria completa das dez verificações ativas.

As dez verificações passaram: passos dos cinco personagens, gestos, câmera, seleção de personagens, áudio, simulação infinita, fluxo real com duas colisões, layouts, controles urbanos e falhas de carregamento/contexto. As verificações afetadas pela última alteração foram executadas novamente com sucesso.

A simulação cobre diferentes taxas de quadros, subida/descida e saltos sobre trens, coleta no teto, ausência de teleporte, doze sementes de distribuição e estabilidade dos pools. O teste real confirma pausa, reinício, descarte da cena anterior, contador, derrota, áudio e ausência de erros inesperados no console. O painel foi verificado em oito tamanhos de tela, incluindo retrato e paisagem, com contadores longos. A medição de uma cena no navegador registrou 125 chamadas de desenho e 98 geometrias.

Limitações: os testes móveis utilizam emulação de tela e toque em navegador de computador; não substituem a avaliação de desempenho em um tablet físico. A velocidade é intencionalmente ilimitada; a acessibilidade do percurso foi simulada por cinco minutos de corrida por semente, sem garantia de reação humana em velocidades arbitrariamente altas.

## Painel visual para crianças

O alvo aparece como uma forma grande. Cinco silhuetas representam as cinco coletas da rodada; cada acerto preenche uma delas com a cor da forma e uma marca de confirmação. Um troféu acompanha o total, sem o rótulo visível Formas. Corações e três marcas de erro continuam separados. Os avisos de coleta usam imagens: forma com confirmação para acerto; forma incorreta, X, seta e alvo para erro. Textos descritivos permanecem disponíveis para leitores de tela. As regras da corrida permanecem iguais.

Arquivos deste acabamento: page.ts, endless-hud.ts, collection-hud.ts, dist/styles/corrida-formas.css, scripts/check-shapes-endless-play.mjs e pacote compilado.

## Visibilidade das formas na pista

As cinco formas foram ampliadas em 40%, com contorno claro e material menos metálico. Elas flutuam um pouco mais alto, com oscilação e rotação menores para preservar a silhueta. A forma-alvo recebe uma seta dourada acima e um halo dourado maior no chão. A área de coleta acompanha o tamanho maior e uma margem lateral de 0,6 m; não alcança o centro entre faixas nem a faixa vizinha. Continuam valendo o espaçamento de 14 m, as cinco coletas corretas por rodada e a derrota no terceiro erro. Os contornos reutilizam as geometrias existentes e os indicadores usam instâncias recicladas.

Arquivos: interaction/collectibles.ts, three/collectibles.ts, scene.ts, scripts/check-shapes-endless.mjs e pacote compilado.

## Pop-up de entrada

Ao abrir a pista, inclusive vindo da seleção de personagem, aparece um pop-up com a mensagem “Pegue 5 formas iguais a esta!”, a forma real da rodada e cinco exemplos visuais. O botão grande Iniciar libera a corrida. Até esse toque, a pista, os controles e a música permanecem parados. O diálogo permite retornar aos jogos e mantém o foco do teclado em seus controles. O reinício de uma corrida continua direto, sem exigir repetir a explicação.

Arquivos desta alteração: page.ts, endless-hud.ts, scene.ts, dist/styles/corrida-formas.css, scripts/check-shapes-intro.mjs, scripts/check-shapes-audit.mjs, package.json e pacote compilado. Execute `npm run test:shapes:intro` para validar a entrada pela seleção, sete tamanhos de tela, foco, início único e retorno.

## Largada livre e pulo das formas

As três formas colocadas diretamente na largada foram removidas. Nenhum coletável começa antes de 60 m do personagem. O espaçamento longitudinal mínimo aumentou de 14 para 22 m, inclusive entre formas de faixas diferentes. Os mesmos limites se aplicam à reciclagem do percurso.

As peças continuam 40% maiores, com contorno branco e halo de contraste reforçado. A altura foi ajustada para permitir passar por cima. Enquanto o personagem está no ar, inclusive no quadro de aterrissagem, não ocorre coleta: pular uma forma não soma acerto nem erro. Correr pela faixa com os pés apoiados continua coletando normalmente, inclusive no teto dos trens.

Validação: cinco formas, com e sem pulo, em 20/30/60/120 FPS, largada livre, espaçamento e reciclagem em doze sementes de percurso. Arquivos: interaction/collectibles.ts, three/collectibles.ts, scene.ts, scripts/check-shapes-endless.mjs e pacote compilado.

## Controles sem botões direcionais

Os quatro botões de movimento foram removidos da interface. Em celular e tablet, deslizar na pista para os lados troca de faixa, para cima pula e para baixo desliza. No computador, continuam funcionando as setas e A/D/W/S, sem setas visíveis na tela. Teclas mantidas pressionadas não repetem comandos; cancelamento do toque e perda de foco continuam limpando os controles.

Arquivos: page.ts, scene.ts, interaction/controls.ts e testes check-shapes-intro.mjs, check-shapes-endless-play.mjs e check-shapes-urban-play.mjs.
