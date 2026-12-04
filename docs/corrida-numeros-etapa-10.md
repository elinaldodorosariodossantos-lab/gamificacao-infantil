# Corrida dos Números — Etapa 10: relatório de estabilização

## A. Estado efetivamente encontrado

O projeto usa Three.js 0.187, TypeScript e esbuild, sem React/R3F, backend ou biblioteca de física. Foram auditadas as etapas 01–07 e 09 presentes no código. A Etapa 08 não existe no projeto.

| Sistema | Estado e verificação |
|---|---|
| Ambiente, pista, gramado, iluminação, carro e câmera | Implementados. Renderização, enquadramento e recursos gráficos verificados no navegador. |
| Direção lateral | Implementada. Setas, A/D, tecla mantida, repetição, liberação, limites, Pointer Events, cancelamento, captura e perda de foco cobertos. |
| Movimento contínuo e velocidade | Implementados. Reciclagem, continuidade, aceleração, teto de 100 km/h, desaceleração e retomada cobertos; lógica validada em diferentes delta times. |
| Obstáculos e impactos | Cone, barreira e bloco implementados. Três faixas com caminho livre, colisão contínua, desvio, recuperação e proteção contra penalização duplicada testados. |
| Números | Apenas 1–10. Modelos, flutuação, distribuição segura, coleta, desaparecimento, histórico e reciclagem testados. |
| Desafios | Alvo válido, disponibilidade na pista, distratores sem conclusão, acerto, espera e próximo desafio testados com simulações reproduzíveis e condução no navegador. |
| Áudio | Motor, música procedural, efeitos locais/gerados e narração implementados. Consentimento, eventos reais, volumes, silêncio, pausa, retorno, falha e descarte cobertos. |
| Largada e acabamento | Contagem 3–2–1, bloqueio antes do início, início único, câmera por velocidade, efeitos de coleta/impacto e destaque de velocidade implementados e testados. |
| Chegada | Somente componente visual reutilizável e oculto; validado isoladamente. Não existe conclusão real de nível para integrá-lo. |
| Progressão e conclusão de níveis | Não implementadas. Nenhuma regra foi criada nesta etapa. |
| Pontuação, ranking e persistência de níveis da corrida | Não implementados e fora do escopo. |

## B. Problemas encontrados e correções

1. **Painéis sobrepostos:** em 844×390, abrir o áudio causava pequena interseção entre velocímetro e desafio. O limite direito do desafio foi ajustado de 388 para 410 pixels apenas na regra de paisagem com áudio aberto. O teste novo compara todos os pares de painéis essenciais e verifica limites da tela.
2. **Leitura de layout por quadro:** `render()` consultava o retângulo do canvas depois das atualizações de interface. As dimensões agora são armazenadas na rotina de redimensionamento já acionada pelo ResizeObserver. A medição inicial registrou 38 consultas em 38 quadros; a amostra posterior registrou zero durante os quadros medidos. Abrir/fechar áudio e mudar orientação continuam atualizando o canvas.
3. **Alocação evitável:** a caixa Box3 de diagnóstico era criada em cada renderização. Agora uma instância por montagem é reutilizada; o cálculo e o contrato dos diagnósticos permanecem iguais.
4. **Aviso de sombras:** o Three.js registrava que PCFSoftShadowMap foi removido e usava PCFShadowMap como alternativa. A cena passou a configurar diretamente PCFShadowMap, mantendo o modo que já era efetivamente utilizado. O teste de estabilidade captura avisos e exige ausência de novos avisos durante o ciclo da corrida.

Arquivos modificados nesta etapa:

- `src/games/corrida-numeros/scene.ts`: dimensões em cache, reutilização da caixa e configuração de sombras.
- `dist/styles/corrida-numeros.css`: correção localizada de espaçamento.
- `package.json`: comando `test:race:audit` e inclusão na suíte da corrida/plataforma.
- `README.md`: referência do relatório.
- Saída compilada `dist/src/games/corrida-numeros/scene.js`.

Arquivos criados:

- `scripts/check-race-audit.mjs`: responsividade, medição de quadros/layout, memória, listeners, desmontagem e remontagem.
- `docs/corrida-numeros-etapa-10.md`: este relatório.

Nenhuma funcionalidade foi removida, nenhuma dependência foi adicionada e o código do Fut-Letras permaneceu intacto.

## C. Testes e evidências

Comandos usados na auditoria:

- `npm run test:race`: suíte existente de renderização, movimento, velocidade, controles, circuito, obstáculos, números, desafios, áudio e acabamento; inclui build/typecheck.
- `node scripts/check-race-audit.mjs --baseline`: medição inicial. Detectou a sobreposição de paisagem e falhou corretamente nesse cenário; não foi considerado aprovado.
- `npm run test:race:audit`: build e teste de estabilidade após as correções.
- `npm run check`: TypeScript e sintaxe de todos os módulos.
- `npm run test:game`: regras do Fut-Letras para verificar preservação.

Não existe comando de lint independente no projeto. Não foi instalada outra estrutura de testes. Os testes anteriores foram mantidos.

Resoluções da auditoria nova: 1440×900 (computador), 1024×768 (tablet em paisagem), 390×844 e 360×740 (celular em retrato), 844×390 (celular em paisagem). Em cada resolução, foram verificados painel de áudio aberto e fechado, alvo, velocidade, histórico, voltar, botões de direção, enquadramento e orçamento gráfico. Os botões de direção têm pelo menos 44×44 pixels. A suíte anterior também verifica tablet 768×1024.

Os testes dirigem o carro por teclado e toque emulado no Chrome e realizam coletas e impactos reais. A seleção e a ordem das falas são verificadas com SpeechSynthesis instrumentado; os arquivos MPEG são decodificados pelo Web Audio real. Isso não equivale a ouvir e avaliar a qualidade da voz instalada.

A inspeção visual foi feita nas capturas de tela do navegador. Não houve sessão manual em aparelho físico, teste de Safari/iOS ou audição humana dos timbres. Esses itens não são declarados aprovados.

Evidências geradas em `.qa`: `corrida-auditoria.json` com métricas e `corrida-auditoria-<largura>x<altura>[-audio].png` com capturas. Não se trata de telemetria de produção.

## D. Desempenho e estabilidade

O cenário mantém reservas fixas de obstáculos e números, geometrias reutilizadas e animação por delta time. Não há estado React por quadro porque React não é utilizado. A auditoria verifica os mesmos recursos gráficos ao redimensionar e mantém os limites existentes de menos de 150 chamadas de desenho e 200 mil triângulos.

Foram reduzidas leituras de layout e alocações de diagnóstico, sem alterar velocidade, colisões, distribuição ou condições de desafio. Não foi feita reconstrução da cena nem troca de tecnologia.

O teste registra FPS e percentis de intervalo entre quadros, mas não usa esses números para declarar fluidez em dispositivos reais: o Chrome de testes é iniciado com `--disable-gpu` e usa renderização por software. A amostra inicial, durante execução concorrente dos testes, teve 14,1 FPS; uma amostra posterior sob concorrência teve 2,8 FPS. Esses valores não constituem comparação válida de ganho de FPS. A otimização comprovada é a retirada das consultas de layout por quadro, não uma promessa de 60 FPS.

Após sair para o catálogo, são verificadas três novas montagens/desmontagens, parada dos quadros do canvas antigo e limites de heap, nós DOM e listeners após coleta de lixo. O teste não comprova ausência de todo vazamento em sessões ilimitadas.

## E. Pendências e próxima ação

| Pendência | Motivo | Próxima ação recomendada |
|---|---|---|
| Conclusão real de nível/chegada e progressão | Etapa 08 ausente; não autorizada como parte da estabilização | Definir e implementar a Etapa 08 separadamente, antes de ligar a chegada visual. |
| Desempenho em hardware real | Ambiente automatizado sem GPU e sem aparelhos físicos | Medir com aceleração gráfica em computador e ao menos um Android/iPhone; registrar FPS e quadros lentos. |
| Voz pt-BR e políticas de áudio de todos os navegadores | Dependem das vozes instaladas, permissões e navegador | Validar voz e retomada por toque em Chrome/Android e Safari/iOS reais. |
| Sessões muito longas | Histórico completo da sessão é mantido em memória e no DOM por requisito anterior | Se sessões longas forem esperadas, medir horas de uso e avaliar virtualização do histórico preservando os registros. |

O jogo continua utilizável sem áudio. Não foram criados novos níveis, números, obstáculos, desafios ou sistemas. Após este relatório, novas alterações aguardam a revisão do usuário.

## Resultado final confirmado

A suíte existente da corrida, executada no início da auditoria com as verificações até a Etapa 09, terminou com código 0. `npm run check` e `npm run test:game` também terminaram com código 0. Após as correções, `npm run test:race:audit` realizou novo build/typecheck e terminou com código 0.

A execução final do teste de estabilidade registrou:

- Cinco resoluções, áudio aberto/fechado e três remontagens aprovados.
- Zero leituras do tamanho do canvas durante 47 quadros medidos.
- 75 geometrias e cinco texturas no cenário medido; recursos gráficos constantes durante as alterações de tela.
- Após sair do jogo: três listeners e 165 nós DOM, preservados após as três remontagens.
- Heap após coleta de lixo: 3.814.556 para 4.141.732 bytes, variação aproximada de 320 KiB no cenário testado; dentro do limite de estabilidade, sem afirmar ausência absoluta de vazamentos.
- Nenhum erro capturado pelo navegador e nenhum aviso capturado pelo teste de ciclo de vida.
- Amostra final, sem outro teste de corrida concorrente: 20,7 FPS, intervalo mediano de 50 ms e percentil 95 de 66,7 ms, em Chrome headless sem GPU e escala de pixels 0,5. Esses valores não comprovam bom desempenho em hardware real; permanece a pendência de medição com GPU/aparelhos físicos.

As capturas finais foram inspecionadas visualmente, incluindo 844×390 com áudio aberto: desafio, velocidade e histórico ficaram separados, mantendo carro e pista visíveis. Nenhum novo problema funcional ficou reproduzido nos cenários cobertos após as correções. As pendências de escopo e compatibilidade descritas acima continuam abertas.
