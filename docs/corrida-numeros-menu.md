# Corrida dos Números — menus conforme as referências

## Telas e navegação

A entrada `#corrida-numeros` apresenta exclusivamente a escolha dos quatro carros 3D nas cores azul, vermelho, rosa e lilás. Os personagens da referência foram substituídos pelas opções reais de carro. O selecionado recebe borda dourada, brilho e selo; as setas laterais alternam as opções. O botão verde **Vamos Jogar!** abre `#corrida-numeros/niveis`.

A segunda tela apresenta três cartões no estilo da referência do Fut-Letras: superfícies claras, contornos dourados, cabeçalhos verdes e botões amarelos. O conteúdo foi adaptado para os números 1–10 e velocidades de 60/80/100 km/h. O bloqueio sequencial, o progresso e as regras da corrida permanecem ativos. O botão de voltar nessa tela retorna à escolha do carro.

Os textos e botões são HTML acessível; os carros continuam sendo modelos 3D interativos, com um único renderer para as quatro prévias. A pintura escolhida permanece salva e é usada na corrida. Não foi usada uma imagem plana para substituir os controles ou os carros.

## Arquivos

Criado `src/games/corrida-numeros/menu-layout.ts` com a marca visual, bandeiras, velocímetro decorativo e ilustrações vetoriais de cadeado/troféu. Atualizados `car-selection.ts`, `levels-page.ts`, `garage.ts`, `level-run-hud.ts`, `dist/src/app.js` e `dist/styles/corrida-numeros.css` para layout, seleção e navegação separados.

Criado `scripts/check-race-menu.mjs`; atualizados os testes da garagem, áudio, auditoria e partida para passar pelo novo botão de entrada nos níveis. `package.json` inclui `npm run test:race:menu`.

## Fundo gerado

Ferramenta utilizada: image_gen integrada, modo padrão, sem CLI/API externa. Arquivo final do projeto: `dist/assets/corrida-numeros/menu-circuit-v1.png`. O fundo é uma imagem decorativa; o logo, cartões, botões e textos são componentes editáveis do projeto.

Prompt final utilizado:

> Use case: stylized-concept. Asset type: full-bleed background illustration for an existing children's 3D arcade racing game menu, wide 16:9 landscape, high resolution. Primary request: a bright polished commercial cartoon 3D racing circuit starting grid, matching the cheerful blue-sky racing-menu reference described here. Scene: vivid azure sky with fluffy clouds, green trees on the sides, colorful race-circuit stands and checkered black-white safety walls at both left and right, distant city shapes, low perspective looking down the start-finish straight. Bottom 50 percent: spacious asphalt starting grid with white starting boxes and a checkered start line across the bottom foreground. Small orange traffic cones only in the extreme bottom corners. Top central 45 percent: predominantly clear bright blue sky, subtly glowing sunrays, spacious for a UI logo and title. Middle 40 percent: keep clear and relatively uncluttered, background architecture softly defocused, enough room for four interactive 3D car-selection cards rendered separately in the app. Style: premium family-friendly stylized 3D game key art, rounded shapes, saturated blue and green, sunny warm light, detailed asphalt, soft shadows, clean readable composition, cinematic but playful. Constraints: NO characters, NO people, NO cars, NO lettering, NO words, NO logos, NO UI buttons, NO UI cards. This is just the attractive racing backdrop; all menu text and cars will be live UI overlaid by the app. Full bleed image, no frame.

## Verificação

O teste do novo menu verifica seleção por clique, alternância pelas setas, entrada nos níveis somente após Vamos Jogar, três cartões com bloqueios, manutenção da pintura lilás ao iniciar a corrida e descarte do renderer da garagem.

Foram verificadas as duas telas em 1672×941, 1440×900, 1024×768, 390×844, 360×740 e 844×390. Não houve corte horizontal. Nas telas amplas, o conteúdo cabe na altura da janela; em celulares e janelas baixas, a rolagem mantém todos os controles alcançáveis. Os controles principais têm pelo menos 44 pixels de altura. Capturas estão em `.qa/corrida-menu-carros-<largura>x<altura>.png` e `.qa/corrida-menu-niveis-<largura>x<altura>.png`.

Os testes usam Chrome e toque emulado; não substituem validação em aparelhos físicos. O código do Fut-Letras e a mecânica da corrida não foram modificados por esta reformulação.

## Seleção visual para educação infantil

Os cartões de níveis foram simplificados: dígitos grandes 1/2/3, velocímetro com indicadores visuais, carro na pintura escolhida, cones, números e bandeira. As frases, unidades de velocidade e rótulos longos deixaram de aparecer nos cartões. Jogar usa triângulo; bloqueio usa cadeado; conclusão usa marca verde. Nomes e regras permanecem em descrições acessíveis.

Implementação em `level-icons.ts`, `levels-page.ts`, estilos e integração da cor no roteador. Passaram build, typecheck/sintaxe e o teste do menu em seis resoluções. Uma conferência adicional validou os três níveis concluídos, controles sem texto visível, descrições acessíveis e aplicação da pintura rosa às ilustrações. As regras da corrida e o progresso não foram alterados. Captura: `.qa/corrida-niveis-icones-concluidos.png`.
