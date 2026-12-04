# Corrida dos Números — Etapa 01

## Resultado

Ambiente inicial do Circuito Aurora com pista fechada de três faixas, asfalto, zebras, marcações, largada quadriculada e pórtico. Carro arcade azul com pintura metálica, faixas, aerofólio, para-lamas, pneus, rodas, retrovisores, lanternas e escapamentos. A câmera fica atrás do veículo. O entorno inclui gramado, árvores, colinas, nuvens, cercas, bandeiras e arquibancada.

Esta etapa é uma apresentação estática do ambiente. Não há direção, corrida em movimento, obstáculos, coleta, áudio, pontuação ou progressão. Etapa 02 não iniciada.

## Análise da arquitetura existente

A plataforma usa HTML/CSS e TypeScript com Three.js 0.187, compilados por esbuild. React e React Three Fiber não estão instalados. A implementação preserva essas dependências e o roteador por hash, seguindo o padrão de montagem/desmontagem do Fut-Letras, sem importar ou alterar seus módulos.

A nova rota é `#corrida-numeros`. O cartão existente do catálogo abre o ambiente. Não há banco de dados, armazenamento ou dependência nova.

## Arquivos criados

- `src/games/corrida-numeros/page.ts`: interface e acessibilidade.
- `src/games/corrida-numeros/scene.ts`: montagem, renderização sob demanda, redimensionamento, descarte e falha de contexto.
- `src/games/corrida-numeros/three/model.ts`: materiais, geometrias, agrupamento e descarte.
- `src/games/corrida-numeros/three/car.ts`: carro estilizado.
- `src/games/corrida-numeros/three/track.ts`: pista, largada e definição do espaço de faixas.
- `src/games/corrida-numeros/three/environment.ts`: cenário ao redor.
- `src/games/corrida-numeros/three/camera.ts`: câmera e enquadramento responsivo.
- `src/games/corrida-numeros/three/lighting.ts`: iluminação, sombras e reflexos locais.
- `dist/styles/corrida-numeros.css`: estilos exclusivos da corrida.
- `scripts/check-race.mjs`: testes de navegador.
- `docs/corrida-numeros-etapa-01.md`: este documento.
- `dist/src/games/corrida-numeros/page.js` e `scene.js`: saídas geradas.

## Arquivos modificados nesta etapa

- `dist/src/app.js`: integração da rota com carregamento tardio da cena.
- `src/library/data.ts`: acesso à corrida pelo cartão existente.
- `dist/src/library/data.js`: catálogo gerado pelo build.
- `dist/index.html`: inclusão do CSS da corrida.
- `scripts/build.mjs`: compilação dos dois pontos de entrada da corrida.
- `scripts/check-ui.mjs`: somente Caça às Cores continua bloqueado no catálogo.
- `package.json`: comando `test:race` e inclusão da regressão no comando `test`.
- `README.md`: link para esta documentação.

O comando build também recompila os módulos existentes de forma determinística; nenhum arquivo fonte do Fut-Letras foi alterado nesta etapa.

## Executar

Com as dependências já instaladas:

```powershell
npm run dev
```

Abrir `http://127.0.0.1:5173/#corrida-numeros`, ou clicar em Corrida dos Números no catálogo. Para somente compilar, usar `npm run build`.

## Validar

```powershell
npm run check
npm run test:race
```

O segundo comando compila e abre o Chrome headless usando a infraestrutura existente. `CHROME_PATH` permite escolher outro executável. Confere renderização WebGL, carro dentro da câmera em 1440×900, 390×844, 360×740 e 844×390, ausência de rolagem horizontal, limite de chamadas/triângulos, retorno ao catálogo, remontagem e mensagem de falha ao perder o contexto gráfico. Falha se o navegador registrar erros inesperados.

Resultado desta etapa: 63–65 chamadas de desenho e aproximadamente 106 mil triângulos por quadro. Pixel ratio limitado a 1,5. O ambiente parado não mantém um loop de animação; redesenha ao redimensionar ou retornar à aba. Esses números verificam o orçamento inicial; não equivalem a uma medição de FPS em aparelhos físicos.

Prévias locais geradas:

- `.qa/corrida-desktop.png`
- `.qa/corrida-celular.png`
- `.qa/corrida-paisagem.png`

## Preparação para etapas futuras

`track.ts` exporta `trackPath` e `roadSpace` com direção, largura das faixas e posição inicial. A cena possui o grupo vazio `future-race-objects`, reservado para futuras entidades. Nenhuma entidade interativa foi implementada. Os componentes permanecem separados para permitir a futura introdução de movimento e mecânicas mediante aprovação.
