# Corrida dos Números — números ao longo do percurso

## Regra atual

A corrida tem um percurso finito de aproximadamente 822 metros. Os dez números de 1 a 10 ficam distribuídos em posições fixas por toda a extensão: o primeiro a 60 metros e o último a 12 metros da chegada. O espaçamento é calculado a partir do comprimento real da pista. Eles não reaparecem, não são trocados de lugar e não ficam concentrados no início.

A linha de chegada tem posição fixa no final do percurso. Ela entra em cena quando faltam 180 metros, independentemente do número de coletas. Coletar o décimo número antes da linha não encerra a corrida: o jogador continua até cruzar a chegada. Só há vitória se cruzar com os dez valores coletados. Se faltar algum, o resultado informa o total encontrado e permite reiniciar. A derrota antecipada após duas colisões permanece.

O painel mostra distância percorrida/total e uma barra de progresso. A narração usa o próximo número ainda à frente; não solicita um número que já passou. A pintura selecionada, os níveis 60/80/100 km/h e o desbloqueio independente foram preservados.

## Mais obstáculos

O intervalo nominal entre fileiras passou de 68–64 para 64–60 metros. A probabilidade de fileiras duplas aumentou de 72–80% para 84–90%. O planejamento respeita os dez números desde a largada e mantém uma faixa livre. Todos os oito tipos existentes continuam disponíveis. A última coleta fica próxima da chegada, com espaço de segurança para cruzar a linha.

## Implementação

- Novo `interaction/course-numbers.ts`: dez posições fixas, coleta única e ausência de reciclagem.
- `levels.ts`: distância do percurso e resultado condicionado ao cruzamento, com motivo próprio para números faltantes.
- `interaction/obstacles.ts`: planejamento inicial com reservas, maior frequência e mais fileiras duplas.
- `three/numbers.ts`: capacidade configurável, usando os dez slots fixos sem criar objetos por quadro.
- `three/finish-line.ts`: posicionamento explícito no final da pista e pequena desaceleração visual após a vitória.
- `scene.ts`: integra distância, coleta, chegada fixa, progresso visual e narração do próximo número.
- `level-run-hud.ts` e `audio/audio-manager.ts`: mensagens diferentes para colisões e números faltantes na chegada.
- Estilos, testes e documentação atualizados. Não houve mudança no Fut-Letras.

## Validação

`node scripts/check-race-course.mjs` executou 72 simulações completas: 24 sementes para cada velocidade, usando a movimentação lateral real. Todas terminaram com dez números na linha e sem colisões. Também confirmou que os valores/posições não mudam, que coletar dez antes da linha não vence antecipadamente, que chegar com nove perde por faltantes e que duas colisões continuam encerrando a partida. A amostra apresentou cerca de 85% de fileiras duplas.

`node scripts/check-race-finish.mjs` verifica o pórtico fixo já visível na aproximação, posicionamento correto mesmo com o circuito transformado, resultado somente após cruzar e a mensagem específica de faltantes. O teste de partida no navegador foi adaptado para exigir o percurso completo e registrar que 10/10 ainda mantém a corrida ativa antes da linha.

Comandos: `npm run test:race:course`, `npm run test:race:finish`, `npm run test:race:levels` e `npm run check`. A validação visual usa Chrome com emulação; não equivale a testes em celulares físicos.

## Resultado final

A partida real no navegador percorreu a pista completa, coletou 1–10 e venceu sem colisões. O teste registrou 10/10 com distância ainda restante e confirmou que o resultado só mudou ao completar o percurso. Também passaram derrota por duas colisões, reinício, próximo nível, persistência e enquadramento em cinco resoluções.

Passaram build/typecheck, sintaxe, testes de níveis/obstáculos/números, a auditoria de painéis e memória e os controles de áudio. Na auditoria de retorno à garagem foi identificado um aviso de Three.js importado duas vezes; o build da corrida agora compartilha os módulos entre garagem e cena com splitting do esbuild. A repetição da auditoria terminou sem avisos, com três listeners e 165 nós DOM após sair da corrida e após três remontagens. O código do Fut-Letras não foi alterado.

## Ordem aleatória dos números

Os valores de 1 a 10 agora são embaralhados uma vez na criação de cada corrida. Cada valor aparece exatamente uma vez; a ordem permanece estável durante a partida e muda nas novas partidas. As dez posições continuam distribuídas proporcionalmente pelo percurso, incluindo a última perto da chegada. A narração acompanha o próximo valor real da pista.

A regressão das 72 corridas simuladas passou com ordens embaralhadas: dez valores únicos, posições estáveis, coleta, colisões e vitória somente no fim. A verificação de tipos/sintaxe também passou. O teste no navegador verifica a ordem no cenário e a narração do primeiro valor, usando uma fonte aleatória controlada para garantir que esse primeiro valor não seja 1.

## Dificuldade dos obstáculos por nível

A geração passou a usar perfis próprios para cada nível, além das velocidades já existentes:

| Nível | Intervalo nominal entre fileiras | Probabilidade de fileira dupla |
|---|---|---|
| 1 | 112 a 104 m | 15% a 25% |
| 2 | 84 a 76 m | 45% a 60% |
| 3 | 64 a 60 m | 84% a 90% |

Os intervalos podem ser ampliados pelo planejamento para reservar o espaço dos números. Uma faixa livre continua garantida. Permanecem os dez valores aleatórios, a chegada no fim do percurso e a derrota por duas colisões.

A suíte do percurso foi adaptada para aplicar o perfil real de cada nível e contar obstáculos efetivamente encontrados antes da chegada. Nas 24 sementes por nível, as médias foram 6,9, 13,6 e 16,7 obstáculos, respectivamente. As 72 simulações terminaram com os dez números na chegada; houve um impacto no conjunto das simulações e nenhuma derrota. Isso valida crescimento de dificuldade sem exigir uma quantidade fixa idêntica em todas as partidas.

Configuração em `interaction/obstacles.ts`, integração em `scene.ts` e regressão em `scripts/check-race-course.mjs`.

## Remoção dos painéis laterais

Foram retirados da tela da corrida os dois painéis: nível/quantidade de números e grade dos números/colisões. A lógica interna de coleta, limite de duas colisões, percurso e resultado permanece ativa. Os testes foram adaptados para verificar a ausência desses painéis e continuar validando os dados internos e os resultados da partida.
