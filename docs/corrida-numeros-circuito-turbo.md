# Corrida dos Números — Circuito Turbo

O cenário da corrida foi reformulado em 3D conforme a referência fornecida, preservando o circuito fechado, a posição das faixas, os controles laterais, os números, obstáculos, áudio, regras dos níveis e a pintura escolhida pelo jogador.

## Cenário

- Asfalto com textura procedural de granulação e gramado com variação de cor.
- Guias vermelhas e brancas contínuas e linha quadriculada de largada.
- Pórtico com placa CIRCUITO TURBO, detalhes quadriculados e setas amarelas.
- Arquibancada à esquerda com assentos coloridos, torcida e refletores.
- Torre de controle com janelas azuis e faixa quadriculada.
- Painel lateral Corrida dos Números.
- Pilhas de pneus vermelhos, brancos e pretos.
- Cercas com malha, vegetação, prédios distantes, nuvens, sol e balão.
- Cores do HUD ajustadas ao azul do cenário de referência.

O cenário é geometria real da cena e acompanha as transformações existentes do circuito. Não foi aplicado um fundo plano para simular a pista. As texturas de asfalto, gramado e placas são geradas localmente por canvas, sem baixar recursos ou adicionar dependências.

## Arquivos

Criados:

- `src/games/corrida-numeros/three/circuit-surfaces.ts`
- `src/games/corrida-numeros/three/scenery-props.ts`
- `scripts/check-race-scenery.mjs`
- `docs/corrida-numeros-circuito-turbo.md`

Modificados:

- `three/environment.ts`, `three/track.ts` e `three/lighting.ts` na pasta da corrida.
- `src/games/corrida-numeros/scene.ts` e `page.ts`.
- `dist/styles/corrida-numeros.css`, `package.json`, `README.md` e saídas compiladas da corrida.

O Fut-Letras e as telas de seleção dos carros/níveis foram preservados.

## Desempenho

Os elementos estáticos são agrupados por material, utilizando o mecanismo existente de batch. A vegetação usa sombras de contato leves e o cenário decorativo não participa da projeção dinâmica de sombras; carro, pista e objetos de jogo preservam o sistema existente de iluminação/sombras. Isso evita desenhar duas vezes todos os elementos distantes da paisagem.

A primeira montagem detalhada atingiu cerca de 359 mil triângulos na largada e foi rejeitada pelo teste de orçamento. Após simplificar superfícies pequenas e rever sombras decorativas, a versão final registrou aproximadamente 202 mil triângulos e 130 chamadas de desenho na largada, dentro do limite de 220 mil/180 chamadas. A quantidade de recursos permaneceu constante: 104 geometrias e dez texturas nos cenários verificados. Não há criação contínua de modelos no ciclo de animação.

## Verificações

`npm run test:race:scenery` realiza build/typecheck e verifica largada, movimento do circuito, nome do cenário, enquadramento, orçamento gráfico, recursos constantes e descarte ao voltar ao catálogo. Foram verificadas 1695×928 na largada e 1440×900, 1024×768, 390×844, 360×740 e 844×390 durante a corrida.

Também foram executados `npm run check`, `node scripts/check-race-levels.mjs` e `npm run test:game`: passaram sintaxe/tipos, regras dos três níveis e regras do Fut-Letras.

Capturas: `.qa/corrida-turbo-largada.png`, `.qa/corrida-turbo-corrida.png` e `.qa/corrida-turbo-<largura>x<altura>.png`.

Os testes usam Chrome com renderização por software e emulação de dispositivos móveis; não equivalem a uma medição de FPS em aparelhos físicos. A referência é uma imagem estática; a implementação mantém a cena jogável e o circuito completo.
