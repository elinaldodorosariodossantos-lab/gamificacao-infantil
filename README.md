# Plataforma educativa — biblioteca de jogos

Aplicação estática somente frontend. A biblioteca é a única página principal: sete cartões ilustrados, filtros por tema e prévias dos jogos em uma janela na própria página.

Não há cadastro, nome, idade, perfil, mapa de evolução, banco de dados, cookies, localStorage ou armazenamento de informações. O filtro selecionado existe apenas na memória da página e volta a “Todos” ao recarregar. Nenhuma mecânica educativa foi implementada nesta etapa.

## Executar

Com Node.js 22 ou superior, execute `node scripts/serve.mjs` e abra http://127.0.0.1:5173. No PowerShell: `npm.cmd run dev`. A pasta `dist` pode ser publicada em qualquer hospedagem estática.

## Organização

- `dist/src/config.js`: nome da plataforma e mascote.
- `dist/src/data.js`: catálogo visual dos sete jogos.
- `dist/src/components.js`: logo, ícones, botões, mascote, ilustrações e cartões.
- `dist/src/app.js`: biblioteca, filtros e modal de prévia.
- `dist/styles/tokens.css`: tokens de design.
- `dist/styles/app.css`: layout responsivo da página única.

## Verificação

`npm.cmd run check` verifica a sintaxe. `npm.cmd run test:ui` verifica a biblioteca, filtros, sete prévias, fechamento dos modais, ausência de formulários e armazenamento e layouts de 360, 390, 768 e 1440 px. O teste usa Chrome local no Windows; outro executável pode ser indicado por `CHROME_PATH`.

As antigas rotas de apresentação, perfil, início, evolução e jogos abrem a biblioteca. Não existem outras telas.
