# Corrida das Formas — Etapa 06

## Implementação

As cinco formas são geometrias extrudadas com bordas suaves: círculo vermelho, quadrado azul, triângulo amarelo, retângulo verde e losango lilás. A rotação oscila discretamente no eixo vertical para preservar a silhueta. Há flutuação, halo no chão, desaparecimento de 0,45 segundo e partículas de coleta por 0,4 segundo. A preferência por movimento reduzido remove a rotação e reduz as partículas.

A lógica mantém seis posições reutilizadas. A primeira forma fica na faixa central a 16 metros. As demais ocupam espaços entre obstáculos, mantendo ao menos 8 metros deles e 20 metros entre formas. A sacola embaralhada varia os cinco tipos; a escolha de faixa evita obstáculos próximos e prefere deslocamentos de uma faixa. Novas posições entram a pelo menos 80 metros do personagem. Se não houver espaço seguro, o objeto aguarda a reciclagem de um obstáculo.

Formas e cenário usam a mesma distância percorrida. Objetos perdidos saem da área ativa ao passar 14 metros atrás do personagem. Não há criação de meshes durante a corrida: cinco grupos instanciados de formas, um de halos e um de partículas compartilham materiais. Recursos são liberados pelo descarte existente da cena.

A coleta usa interseção contínua de intervalos laterais, longitudinais e verticais, considerando o corpo durante pulo e deslize. O sinalizador `collected` pertence ao objeto e à sua geração, impedindo duplicidade. Durante o feedback de impacto, novas coletas ficam bloqueadas. O registro interno mantém a última coleta e até 128 registros recentes; isso não aparece como pontuação. A corrida e a velocidade continuam normalmente.

O indicador mostra o ícone e o nome da última forma. Uma mensagem breve anuncia a coleta; o aviso de colisão tem prioridade. Teclado, botões, seleção e demais jogos foram preservados. Não foram adicionados áudio, desafios por objetivo, fases ou pontuação.

## Arquivos desta etapa

Criados:
- `src/games/corrida-formas/collectible-data.ts`: catálogo e cores.
- `src/games/corrida-formas/interaction/collectibles.ts`: distribuição, contato e registro.
- `src/games/corrida-formas/three/collectible-geometry.ts`: silhuetas e extrusão.
- `src/games/corrida-formas/three/collectibles.ts`: renderização instanciada e efeitos.
- `src/games/corrida-formas/collection-hud.ts`: ícones, nome e mensagem.
- `scripts/check-shapes-collectibles.mjs`: testes de lógica/geometria.
- `scripts/check-shapes-collectible-play.mjs`: teste real no navegador.
- Este documento.

Modificados:
- `src/games/corrida-formas/scene.ts`: integração dos coletáveis.
- `src/games/corrida-formas/page.ts`: indicador e mensagem.
- `dist/styles/corrida-formas.css`: apresentação responsiva.
- `package.json` e `README.md`: comando e documentação.
- `scripts/check-shapes-movement.mjs`: observa a animação curta de deslize no navegador, evitando perder o estado entre chamadas da automação.
- Bundles da Corrida das Formas em `dist/src/games/corrida-formas/`, gerados pelo build.

## Executar e validar

Execute `npm run dev`, abra a biblioteca e escolha Corrida das Formas. Selecione um personagem e pressione Vamos Jogar. O acesso direto a `/#corrida-formas` pede Começar. Use A/D ou setas laterais, W/Cima para pular e S/Baixo para deslizar; os quatro botões atendem toque e mouse.

A primeira forma vem pela faixa central. Ao tocá-la, confira o desaparecimento, o efeito, o nome e o ícone. Continue alternando faixas para coletar outros tipos e desviar dos obstáculos. Confirme que as formas perdidas passam normalmente e que uma colisão mantém sua própria mensagem.

Execute `npm run test:shapes:collectibles` para compilar e rodar lógica das formas, regressão de obstáculos e teste de coleta real. Os testes de lógica verificam 24 sementes aleatórias durante 600 segundos simulados cada, afastamento de obstáculos, três faixas, cinco geometrias, bloqueio durante impacto, ausência de duplicidade e estabilidade do pool. O navegador verifica coleta real, indicador, mensagem, continuidade, descarte e console em computador, tablet e celular simulados.

Limitação: emulação de dispositivos não substitui medir fluidez e toque em tablets/celulares físicos. A seleção usa as artes já existentes; esta etapa não substitui personagens nem cenários.

A Etapa 07 depende de nova aprovação.

## Resultados de validação

- Compilação TypeScript/esbuild e verificação de sintaxe aprovadas.
- Cinco geometrias extrudadas, nomes/ícones e prioridade do aviso de impacto aprovados.
- Coleta única de cada tipo verificada a 20, 30, 60 e 120 FPS, em ritmos de 4 e 10 m/s.
- Distribuição e reciclagem verificadas com 24 sementes, 600 segundos simulados por semente, mantendo as margens e IDs estáveis.
- Regressão matemática de obstáculos aprovada: pulo, deslize, desvio, contato contínuo e ausência de múltiplos impactos por objeto.
- Controles de teclado/toque, cancelamento, foco, enquadramento e limites aprovados em seis resoluções.
- Corrida contínua aprovada: início explícito/pela seleção, duplo clique, pausa/retomada, estabilidade dos recursos e quatro resoluções.
- Biblioteca, retorno, descarte/reabertura e preservação da prévia anterior aprovados em seis resoluções.
- Coleta real no Chrome aprovada com nome/ícone/mensagem corretos, corrida sem interrupção e console limpo. Foram usadas as resoluções 1280×800, 1024×768, 390×844 e 844×390. O teste confirma o orçamento existente de até 120 chamadas de desenho e 95 geometrias e a estabilidade dos recursos após a coleta.

Os testes de toque observam o pulo/deslize durante a animação no navegador: consultar somente o estado após uma chamada de automação podia perder essas ações curtas. Não foi necessário mudar os controles do jogo.
