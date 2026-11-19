# Identidade visual — Etapa 01

## Conceito

**Órbita** é um nome provisório centralizado em `dist/src/config.js`. A ideia é um universo de pequenas descobertas: cenários espaciais acolhedores, formas simples com volume, ilustrações originais e linguagem curta e amigável. A aplicação se apresenta como um universo de jogos, com biblioteca e jornada, evitando uma composição de painel escolar.

As imagens mencionadas no briefing não vieram anexadas. A composição segue as referências descritas em texto, com uma identidade original.

## Paleta

| Papel | Cor | Uso |
| --- | --- | --- |
| Roxo principal | #7025D9 | Identidade, estados selecionados e superfícies |
| Roxo secundário | #8B35F0 | Gradientes, detalhes e mascote |
| Amarelo | #FFD629 | Botões principais, estrelas e fase atual |
| Azul | #25B9F2 | Cenários, cartões e olhos do mascote |
| Verde | #35C979 | Ilustrações e fase concluída demonstrativa |
| Branco | #FFFFFF | Cartões e texto sobre fundos escuros |
| Fundo claro | #F7F4FF | Biblioteca, perfil e início |
| Texto principal | #24134D | Títulos e texto em superfícies claras |

Todos os tons auxiliares também estão em tokens CSS. Amarelo recebe texto escuro. Roxo recebe texto branco. Cores vivas não são usadas como texto pequeno em fundo branco. Estados têm ícones e rótulos, além de cor.

## Tipografia

Família configurada: Nunito, Trebuchet MS, Segoe UI, sans-serif. A versão entregue funciona com fontes locais, sem serviço externo. Títulos grandes têm peso 900, textos peso normal, botões e seletores peso 800–900. Texto base: 16 px; corpo do texto de destaque: 18–20 px; títulos de tela: 32–56 px, ajustados ao dispositivo. Metadados secundários usam 12–13 px. Rótulos e textos principais permanecem maiores.

## Mascote

**Nilo** é um pequeno robô explorador com carcaça clara, olhos azuis expressivos, detalhes roxos e núcleo amarelo. O SVG original usa gradientes para dar volume e não depende de arquivos externos. Variantes roxa, azul e rosa identificam os três companheiros. A propriedade `expression` oferece `happy` e `excited`; `color` seleciona a variante.

O componente tem grupos `robot-body` e `robot-hand`, próprios para futuras animações. Os gradientes recebem identificadores únicos por instância. Para substituir o desenho por arte final, mantenha a assinatura do componente `mascot()` e seus rótulos de acessibilidade.

## Componentes e comportamento

Logo, ícones, botões, cartões de jogos e ilustrações têm funções compartilhadas. Header, campos, seletores, medalhas, trilha, indicador de estados e modal têm estilos reutilizados. O catálogo é orientado por dados: adicionar um jogo em `data.js` o torna disponível na biblioteca e nos filtros.

Botões amarelos têm relevo, altura mínima de 58 px e resposta suave ao toque. Controles compactos têm 42–46 px. Cartões têm cantos arredondados e elevação sutil. O foco de teclado é visível. Modais usam o elemento nativo `dialog`, com contenção de foco, fechamento por Escape e restauração do foco.

## Telas

1. **Apresentação:** universo roxo, logo, mensagem curta, mascote em planeta ilustrado e botão de início.
2. **Perfil:** nome ou apelido, idades de 3 a 8 anos, três companheiros e botão de continuidade.
3. **Início:** saudação, mascote, destaque Fut-Letras, acesso à biblioteca e mapa.
4. **Biblioteca:** sete jogos ilustrados, filtros por tema e páginas de prévia.
5. **Evolução:** trilha de cinco fases, estados concluído/atual/bloqueado e medalhas de exemplo.

## Responsividade e movimento

A composição se adapta a celular, tablet e desktop com grades fluidas, cartões em uma a três colunas e navegação inferior em telas pequenas. Todas as telas têm acesso a perfil e controle de áudio. Entrada de página, elevação de cartões e flutuação do mascote usam CSS, sem Framer Motion ou outra dependência. `prefers-reduced-motion` desliga animações e transições.

## Limites

Este protótipo não mede aprendizagem, não registra desempenho e não infere adequação por idade. Idade e personagem são escolhas visuais da sessão. As prévias não executam atividades. O mapa e as medalhas não representam progresso real. A próxima etapa pode substituir os dados demonstrativos por uma camada funcional, preservando os componentes visuais.
