# Corrida das Formas — Etapa 02

## Entrega e navegação

A biblioteca abre `#corrida-formas/personagens`. Essa tela mostra Ninja, Menina, Menino, Princesa e Huck, com título, instrução curta, cartões grandes, destaque exclusivo e botão Vamos Jogar. Selecionar um cartão não abre a corrida.

Vamos Jogar abre a rota original `#corrida-formas`, preservando pista, cidade, câmera e cena estática. O personagem escolhido substitui o modelo temporário. O acesso direto à rota original continua disponível, usando a escolha salva ou Menino como padrão.

O botão de seta da seleção retorna à biblioteca. A escolha permanece ao retornar e recarregar a página.

## Modelos visuais

Os cinco personagens são modelos 3D procedurais originais, feitos com as geometrias e materiais do Three.js instalado. Compartilham proporções infantis, rosto amigável e pose de aventura, mas possuem cores e acessórios diferentes:

- Ninja: traje azul-escuro, faixa laranja e máscara.
- Menina: roupa rosa, calça verde-azulada e rabo de cavalo.
- Menino: roupa azul, tênis e cabelo castanho.
- Princesa: túnica curta lilás adaptada à corrida, tênis e coroa dourada.
- Huck: físico mais largo, pele em tom terroso, cabelo dourado, roupa verde-azulada e detalhes laranja. Sem pele verde ou identidade de personagens de franquias.

Não há modelos externos GLB ou caminhos de assets inexistentes. Os modelos são estilizados e construídos no código, sem rig ou animação esquelética. Ilustrações SVG simplificadas aparecem somente como alternativa se o navegador não oferecer WebGL ou perder o contexto.

## Seleção e recursos

`ShapesCharacterSelection` guarda um único ID validado, separado da cena. A chave de localStorage é `corrida-formas-character-v1`. Se a leitura ou gravação estiver indisponível, a seleção continua em memória. Valores inválidos mantêm a opção padrão.

As cinco prévias usam um renderer e um contexto WebGL, com viewports independentes. Cada modelo é criado uma única vez por montagem. A seleção apenas atualiza destaque e escala. A página renderiza ao abrir, redimensionar, voltar à aba ou mudar a seleção; não há loop contínuo de animação. As transições CSS respeitam redução de movimento. A cena e a seleção compartilham o bundle Three.js gerado com splitting pelo esbuild.

Ao navegar, os eventos, ResizeObserver, geometrias, materiais e contexto são liberados. Se o contexto for perdido, a seleção permanece funcional com os SVGs.

Teclado: Tab navega pelos controles; Enter/Espaço selecionam; setas, Home e End alternam os personagens com foco visível. Os cartões anunciam seu estado com aria-pressed e uma região de status informa a escolha.

## Arquivos criados

- `src/games/corrida-formas/characters.ts`: catálogo e estado persistente.
- `src/games/corrida-formas/character-menu-page.ts`: página e alternativas SVG.
- `src/games/corrida-formas/character-menu.ts`: prévias 3D, eventos, seleção e descarte.
- `scripts/check-shapes-characters.mjs`: testes da seleção e da integração.
- `docs/corrida-formas-etapa-02.md`: este documento.

## Arquivos modificados

- `src/games/corrida-formas/three/runner.ts`: fábrica dos cinco modelos.
- `src/games/corrida-formas/scene.ts`: recebe o ID selecionado.
- `src/games/corrida-formas/page.ts`: descrição acessível atualizada.
- `dist/styles/corrida-formas.css`: estilos isolados da seleção.
- `src/library/data.ts`: endereço de entrada do novo jogo.
- `dist/src/app.js`: rota da seleção e passagem da escolha à cena.
- `scripts/build.mjs`: entradas dos novos módulos.
- `scripts/check-shapes-stage1.mjs`: acesso pela biblioteca passa pela seleção, preservando as verificações da pista.
- `package.json`: comando test:shapes:characters.
- `README.md` e documentação da Etapa 01: links de navegação.
- Bundles gerados em `dist/src/games/corrida-formas/` e `dist/src/library/`.

Nenhum arquivo-fonte do Fut-Letras ou da Corrida dos Números foi modificado.

## Executar e validar

Execute `npm run dev` e abra `http://127.0.0.1:5173/#corrida-formas/personagens`, ou entre pela biblioteca. Escolha um cartão e pressione Vamos Jogar.

Execute `npm run test:shapes:characters` para compilar e validar as Etapas 01 e 02.

Os testes verificam os cinco modelos, seleção exclusiva, ausência de entrada automática ao selecionar, persistência após recarga, teclado, integração de cada personagem ao cenário, liberação da galeria, retorno à biblioteca, alternativa após perda de contexto e ausência de erros no console. O layout foi validado em 1440×900, 1024×768, 768×1024, 390×844, 360×740 e 844×390. As capturas ficam em `.qa/corrida-formas-personagens-*.png`.

A regressão da Etapa 01 valida novamente a pista de três faixas, enquadramento central, renderização estática, recursos limitados, descarte e reabertura.

A verificação móvel usa emulação do Chrome. Desempenho em aparelhos físicos ainda precisa ser avaliado no dispositivo.

Não foram implementados controles, pulo, deslizar, movimento da pista, obstáculos, coletáveis, áudio, pontuação ou fases. A Etapa 03 não foi iniciada.

Atualização visual posterior: a seleção agora usa as [artes e a composição da referência](corrida-formas-selecao-referencia.md). As prévias WebGL anteriores foram preservadas em módulo próprio; a corrida continua com personagens 3D reais. As regras de seleção e persistência permanecem as mesmas.
