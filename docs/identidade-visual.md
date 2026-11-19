# Identidade visual da biblioteca

A plataforma mantém uma única página principal de jogos, conforme a revisão de escopo. Funciona inteiramente no navegador, sem banco de dados, cadastro ou armazenamento. Não solicita nem utiliza nome ou idade de alunos.

## Direção visual

Órbita é o nome provisório, configurável em `dist/src/config.js`. O mascote Nilo acompanha o cabeçalho ilustrado da biblioteca. Os sete jogos preservam suas ilustrações SVG originais, cartões arredondados e filtros por tema. As prévias abrem em um modal, sem sair da biblioteca.

## Paleta

| Papel | Cor |
| --- | --- |
| Roxo principal | #7025D9 |
| Roxo secundário | #8B35F0 |
| Amarelo | #FFD629 |
| Azul | #25B9F2 |
| Verde | #35C979 |
| Branco | #FFFFFF |
| Fundo claro | #F7F4FF |
| Texto | #24134D |

Tokens auxiliares, espaçamentos, tipografia e sombras estão em `tokens.css`. Tipografia: Nunito, Trebuchet MS, Segoe UI e sans-serif como alternativas locais, sem requisições externas.

## Componentes e acessibilidade

Logo, mascote, ícones, botões e cartões são reutilizáveis. Os filtros são gerados pelos temas do catálogo. A interface tem foco visível, botões adequados ao toque, diálogo nativo com Escape e retorno de foco e preferência por movimento reduzido. O layout usa uma, duas ou três colunas conforme a largura.

## Escopo atual

Apresentação, perfil, saudação personalizada, seleção de idade, escolha de avatar, evolução e medalhas foram removidos. Os jogos ainda são prévias visuais e não contêm mecânicas, pontuação ou recompensas. A seleção de filtro é transitória e se perde ao recarregar. Não há coleta ou persistência de dados.
