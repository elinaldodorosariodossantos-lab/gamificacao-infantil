# Corrida das Formas — acabamento dos personagens

Os cinco modelos foram refeitos usando a referência enviada como direção de proporção, expressão e detalhes. Os IDs, a escolha salva, os controles e a velocidade da corrida foram preservados.

## Melhorias

- Cabeças arredondadas, olhos com íris e reflexos, sobrancelhas curvas, nariz, bochechas e sorriso com dentes.
- Cabelos em mechas curvas afuniladas, com volume e detalhes também na parte de trás.
- Braços e pernas com articulações sobrepostas, evitando o aspecto de peças separadas; mãos com polegar e nós dos dedos.
- Tênis com cadarços, faixas e sola detalhada.
- Ninja com capuz, máscara, faixa e amarrações; Menina com conjunto rosa, rabo de cavalo e detalhes esportivos; Menino com colete, capuz, zíper e bolsos; Princesa com vestido curto rosa, coroa e acabamentos dourados; Huck com físico largo, colete verde-azulado e acessórios laranja.
- Personagens maiores nas prévias, mantendo um único contexto WebGL e os mesmos materiais agrupados.

Os modelos continuam procedurais e originais, não são arquivos de personagens licenciados nem cópias exatas da ilustração. O Huck conserva sua aparência própria. As animações continuam procedurais, sem rig externo.

## Arquivos

Criados:
- `src/games/corrida-formas/three/character-parts.ts`: materiais, formas orgânicas, membros, curvas e mãos.
- `src/games/corrida-formas/three/character-head.ts`: rosto, cabelo e acessórios da cabeça.

Modificados:
- `src/games/corrida-formas/three/runner.ts`: corpos, roupas, poses e montagem compartilhada.
- `src/games/corrida-formas/characters.ts`: ajustes nas cores das roupas.
- `src/games/corrida-formas/character-menu.ts`: enquadramento e escala das prévias.
- Bundles gerados de `dist/src/games/corrida-formas/`.

A geometria é criada na montagem e agrupada por material. Não há novas dependências ou recursos externos. A fábrica é a mesma na seleção e durante a corrida.

## Validação

Comandos: `npm run build`, `node scripts/check-shapes-camera.mjs`, `node scripts/check-shapes-characters.mjs` e `node scripts/check-shapes-stage1.mjs`.

A verificação de câmera cobre os cinco personagens, pulo combinado com troca dupla de faixa, duas direções, cinco resoluções e 20/30/60/120 FPS. A seleção é testada em seis resoluções, incluindo escolha exclusiva, teclado, persistência, entrada na corrida com cada modelo, alternativa sem WebGL e descarte. A regressão do cenário verifica proporções, recursos gráficos e console. Os dispositivos móveis são emulados no Chrome.

As etapas de controles e corrida contínua permanecem preservadas. Nenhum recurso da Etapa 05 foi iniciado.
