# Corrida das Formas — Etapa 08

## Recursos encontrados e decisão

O projeto já usa Web Audio na Corrida dos Números, com canais separados, síntese de notas, envelopes curtos e descarte do contexto. Os arquivos `som/comemoração.mpeg` e `som/perdeu.mpeg` são gravações de torcida usadas nos jogos anteriores. Não havia uma trilha musical infantil independente disponível.

A Corrida das Formas segue o padrão técnico existente de Web Audio, sem dependências adicionais. Seu controlador é independente: não importa o motor, a narração ou as regras da Corrida dos Números, nem modifica aquele jogo. Os efeitos e a trilha desta etapa são sintetizados localmente a partir de uma composição criada para o projeto, sem amostras ou gravações de terceiros. O conteúdo musical e os efeitos estão dedicados sob CC0 no arquivo `docs/corrida-formas-audio-CC0.txt`.

## Sons

- Forma-alvo correta: duas notas agudas ascendentes, aproximadamente 0,27 s.
- Outra forma: nota suave e neutra de aproximadamente 0,15 s; não altera o desafio.
- Pulo: duas notas curtas ascendentes, aproximadamente 0,18 s, somente quando o movimento é aceito.
- Colisão: duas notas graves suaves, aproximadamente 0,21 s, acionadas pela colisão real.
- Conclusão: vinheta ascendente de quatro notas, aproximadamente 0,53 s. Substitui o efeito comum do terceiro acerto, evitando dois efeitos simultâneos.

A música é instrumental, com notas suaves, pausas e acompanhamento discreto: 100 BPM, ciclo de 32 subdivisões. O canal de música usa ganho 0,28 e o de efeitos 0,55, além dos envelopes individuais e do ganho geral de 0,8. Um compressor limita picos. No máximo 12 vozes podem existir simultaneamente; os efeitos anteriores são interrompidos ou cedem a efeitos prioritários, com prioridade maior para conclusão e colisão. Não há filas longas nem reprodução atrasada de eventos antigos.

A programação musical tem relógio próprio de 100 ms, sem depender da fluidez da renderização 3D. Agendam-se apenas os próximos 200 ms. As notas desconectam seus recursos ao terminar.

## Controles e ciclo de vida

Dois botões sempre visíveis controlam Música e Efeitos separadamente. Eles possuem ícones, texto de estado, `aria-pressed`, rótulos e contorno de foco. Desligado aparece com cor discreta e um traço sobre o ícone. As preferências são salvas apenas neste navegador, na chave `corrida-formas-audio-v1`, e permanecem entre desafios, saídas e novas corridas. Se o armazenamento estiver indisponível, a corrida continua usando as preferências em memória.

Não se cria um AudioContext ao abrir a página. A inicialização depende de um gesto confiável de toque, clique ou teclado. Começar inicia o áudio quando permitido. Pela seleção, a corrida pode abrir automaticamente; nesse caso o próximo toque/tecla desbloqueia o áudio, e o painel mostra “Toque para ouvir”. O primeiro pulo pode aguardar brevemente a liberação do contexto, sem reapresentar sons antigos.

Desligar música não desliga os efeitos, e vice-versa. Desligar ambos remove as vozes, encerra o relógio e suspende o contexto. Perda de foco ou mudança de aba também pausa o áudio. Ao voltar, o contexto previamente desbloqueado pode retomar; quando o navegador exigir, um novo gesto permite tentar novamente. Ao sair da corrida, o contexto é fechado e os listeners são removidos. Não fica música tocando na biblioteca.

Se Web Audio não existir ou falhar, o painel informa “Som indisponível. A corrida continua.”. Não há dependência entre áudio e movimentação, coleta, obstáculos ou desafios.

## Arquivos

Criados:
- `src/games/corrida-formas/audio/audio-manager.ts`: síntese, música, canais, preferências, prioridades e recursos.
- `src/games/corrida-formas/audio/audio-panel.ts`: marcação, ícones e controles acessíveis.
- `scripts/check-shapes-audio.mjs`: testes do controlador e de falhas.
- `scripts/check-shapes-audio-play.mjs`: integração com áudio real e gestos no Chrome.
- `docs/corrida-formas-audio-CC0.txt`: origem e dedicação do conteúdo sonoro.
- Este documento.

Modificados:
- `src/games/corrida-formas/page.ts`: botões de música e efeitos.
- `src/games/corrida-formas/scene.ts`: integração nos eventos reais, gestos, pausa e descarte.
- `dist/styles/corrida-formas.css`: controles responsivos e estado visual.
- `package.json`: comando de testes.
- Bundles da Corrida das Formas em `dist/src/games/corrida-formas/`, gerados pelo build.

Regras dos desafios, quantidade de três formas, velocidade, personagens, pista e navegação não foram alterados. Não foram adicionados áudio aos outros jogos, ranking, banco de dados ou pontuação.

## Como testar

Execute `npm run dev` e abra Corrida das Formas. Inicie a corrida com um clique/toque real e use volume confortável no aparelho.

1. Pule e confira o efeito curto. Manter W/Cima pressionado não deve repetir o som sem um novo pulo aceito.
2. Colete o alvo, outra forma e atinja um obstáculo: cada evento deve ter efeito distinto.
3. Complete três acertos: confira a vinheta e a continuação normal da corrida.
4. Desative só Música: os efeitos devem continuar. Depois ative Música e desative só Efeitos: a trilha deve continuar.
5. Desative ambos: a corrida, controles e desafios devem continuar normalmente.
6. Saia e entre de novo, ou recarregue: confira as mesmas preferências. O som deve aguardar interação quando exigido pelo navegador.
7. Troque de aba e retorne, e saia para a biblioteca: não deve ficar áudio tocando fora da corrida.
8. Em tablet/celular, confira toque, estado dos botões e espaço livre para personagem e controles.

Execute `npm run test:shapes:audio`. O comando compila o projeto, valida o controlador e as regras preservadas dos desafios e testa a integração real no navegador. O teste do controlador cobre os cinco efeitos, canais separados, persistência, silêncio total, prioridade e limite de vozes, primeiro pulo, pausa, fechamento e indisponibilidade do Web Audio.

Os testes móveis usam emulação. A qualidade percebida, volume final e políticas de desbloqueio devem também ser conferidos nos aparelhos físicos e no Safari/iOS. O nível audível depende do volume configurado no aparelho.

A Etapa 09 não foi iniciada.
