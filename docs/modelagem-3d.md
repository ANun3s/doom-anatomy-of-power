# Passe de modelagem 3D

## Auditoria (o que havia)
1. Nenhum modelo 3D no navegador: tudo eram chapas 2D em camadas. A câmara não podia rodar nem entrar em nada.
2. Por área de tela, os mais fracos: castelo e pinheiros em primitivas, salão com um vão repetido, trono sem espessura, laboratório sem encaixes, máscara só de frente, revista plana.
3. Preservados: `assets-src/originais/atelier-v1`, a etiqueta `v1` do git e todas as chapas, que servem de reserva se um modelo não carregar.

## Como refazer
`blender --background --factory-startup --python assets-src/scripts/<nome>.py`, depois `node assets-src/scripts/comprimir.mjs <nome>`.
As esculturas do personagem nascem das fórmulas originais (`voxelizar.mjs`), por isso a silhueta é a mesma. As fontes `.blend` são geradas em `assets-src/blender` e não vão para o repositório.

## Triângulos e peso (medidos)
| Modelo | Alta | Média | Leve | Ficheiro em alta |
|---|---|---|---|---|
| Latvéria | 781 233 | 441 387 | 295 386 | 8,4 MB |
| Salão, trono e soberano | 594 732 | 290 647 | 153 750 | 4,0 MB |
| Laboratório | 332 504 | 185 234 | 93 585 | 2,4 MB |
| Máscara | 176 576 | 71 513 | 25 481 | 0,9 MB |
| Manopla | 99 264 | 39 517 | 14 875 | 0,5 MB |
| Revista | 41 758 | 24 826 | 14 805 | 0,15 MB |

São cenas inteiras. A máscara (alta) passa do orçamento de 120 mil do briefing; o custo medido dela é de 3,2 ms por quadro.
Computador usa alta, telemóvel usa leve; `?nivel=high|medium|low` força.

## Motor de tinta
`src/three/palco.ts` desenha a geometria uma vez e `shaders/nanquim3d.ts` calcula contorno, luz, matéria e hachura numa só passagem.
A hachura é medida na posição do mundo: não desliza com a câmara. Exceção: no rotor e no anel do reator, que giram, o traço fica parado enquanto a peça roda.
Materiais em `materials/tintas.glsl.ts`; luz de cada ambiente em `environments/cenas3d.ts`.

## Notas (0 a 10, avaliação própria sobre `docs/inspecao` e o site)
| Elemento | 1.ª ronda | 2.ª ronda | O que mudou / o que falta |
|---|---|---|---|
| Máscara | 8 | 9 | meios-tons e luz lateral |
| Salão | 7 | 9 | oclusão nas paredes, tecido e chão |
| Trono | 6 | 8,5 | estava na sombra de um arco |
| Soberano | 6 | 7,5 | lâminas na armadura; mãos ainda simples |
| Latvéria | 7 | 8,5 | fachada da torre; vegetação repetida |
| Laboratório | 7 | 8,5 | vidro transparente; microscópio é o objeto mais fraco |
| Revista | 4 | 8,5 | normais corrigidas, capa impressa, folha que dobra |

## Limites
- Não foi fornecido nenhum modelo de referência: arquitetura, trono e laboratório são interpretação autoral.
- Continuam em 2D: capa, Antes da máscara, Ciência e magia, Arquivo, Multiverso e Absoluto.
- Desempenho medido só numa AMD Radeon integrada; nada foi medido numa GTX 1660 Super nem num telemóvel real.
