# DOOM: a anatomia do poder

**Ver online:** https://anun3s.github.io/doom-anatomy-of-power/

Projeto conceitual independente, sem vínculo com a Marvel ou a Disney. Doutor Destino pertence à Marvel. `npm run deploy` compila e publica no GitHub Pages.
Graphic novel interativa, conceitual e independente. React, TypeScript, Vite, GSAP, Lenis, Three.js.

- `npm run dev` ou `npm run build` e `npm run preview`: http://localhost:4300
- `npm test`: roteiro, estilhaços e arquivo
- `node tests/e2e.mjs mesa|bolso|calmo|estatico`: interações reais (precisa do Chrome e do servidor ligado)
- `node tests/desempenho.mjs 1440 900` e `node tests/fugas.mjs`: medições
- `node tests/previas.mjs`: miniaturas do sumário
- `npm run arte`: volta a imprimir as chapas
- `?estatico` no endereço mostra a versão sem WebGL

Ver `docs/direcao-de-arte.md` e `docs/fontes.md`.

## Modelos 3D
Ver `docs/modelagem-3d.md`. `node tests/inspecao.mjs` fotografa um modelo; `node tests/custo.mjs high` mede o custo por quadro.
