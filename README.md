# Plataforma educativa — Etapa 01

Protótipo navegável das cinco telas, sem dependências de execução ou instalação. Nenhuma mecânica de jogo, pontuação, banco de dados ou adaptação por idade foi implementada.

## Executar

Com Node.js 22 ou superior, execute `node scripts/serve.mjs` e abra http://127.0.0.1:5173. No PowerShell também é possível usar `npm.cmd run dev`. Para hospedagem estática, publique a pasta `dist`.

## Organização

- `dist/src/config.js`: nome provisório, mascote e opções de personagem.
- `dist/src/data.js`: catálogo extensível dos sete jogos e mapa demonstrativo.
- `dist/src/components.js`: logo, ícones, botões, mascote SVG com expressões, ilustrações e cartões.
- `dist/src/app.js`: telas, navegação por hash, filtros, perfil temporário e modal acessível.
- `dist/styles/tokens.css`: cores, tipografia, espaçamento, bordas, sombras e movimento.
- `dist/styles/app.css`: composição e responsividade.
- `docs/identidade-visual.md`: guia da identidade e orientações para continuidade.

## Fluxo

Apresentação → perfil → início → biblioteca → prévia de jogo. A navegação principal também abre diretamente o início, a biblioteca e a evolução. O perfil pode ser editado pelo avatar no cabeçalho. Os filtros mostram jogos por tema. O controle de áudio permite ouvir um pequeno sinal de prévia ao ativar; não há trilha sonora contínua.

As escolhas do perfil ficam apenas na memória da aba e desaparecem ao recarregar. O mapa é um exemplo fixo, identificado em texto e nos rótulos acessíveis. Os botões das fases abrem explicações, sem desbloquear conteúdo ou atribuir conquistas.

## Verificação

`npm.cmd run check` verifica a sintaxe dos módulos. `npm.cmd run test:ui` verifica navegação, perfil, filtros, modais, segurança de renderização e ausência de transbordamento nas larguras 360, 390, 768 e 1440 px. Esse teste usa uma instalação local do Chrome em seu caminho padrão do Windows; pode ser informado outro executável pela variável `CHROME_PATH`.

Não é necessário compilar. As fontes locais de fallback permitem executar sem conexão; Nunito é a primeira opção se estiver instalada. Para adotar um arquivo de fonte licenciado nas próximas etapas, adicione um `@font-face` em `tokens.css`.
