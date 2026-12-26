// BIBLIOTECA DE MATERIAIS — a mesma numeração da forja (assets-src/scripts/forja.py)
export const MATERIAIS = ['', 'pedra', 'telha', 'metal', 'madeira', 'tecido', 'papel', 'vitral', 'cobre', 'rocha', 'mato', 'marmore', 'couro', 'luz', 'vazio', 'ferro', 'capa', 'neve', 'vidro'] as const
type M = { hac: number; refl: number; relevo: number; gasto: number; passo: number; branco: number; ret: number; freq: number; dir: 0 | 1 | 2; padrao: 0 | 1 | 2 | 3 | 4 }
// hac densidade da hachura · refl reflexo gráfico · relevo microdetalhe · gasto desgaste de aresta · passo distância entre traços
// branco a partir de que luz o papel fica limpo · ret retícula em vez de traço · dir 0 fatias oblíquas, 1 vertical, 2 anéis · padrao 1 cantaria 2 telha 3 veio 4 estrato
export const TINTAS: Record<Exclude<(typeof MATERIAIS)[number], ''>, M> = {
  pedra: { hac: 1, refl: 0, relevo: .38, gasto: .5, passo: 1, branco: .70, ret: 0, freq: 5, dir: 0, padrao: 1 }, telha: { hac: 1.1, refl: 0, relevo: .2, gasto: .3, passo: .9, branco: .80, ret: 0, freq: 6, dir: 1, padrao: 2 },
  metal: { hac: 1, refl: 1, relevo: .07, gasto: .8, passo: .9, branco: .84, ret: 0, freq: 9, dir: 0, padrao: 0 }, madeira: { hac: .9, refl: .1, relevo: .16, gasto: .5, passo: 1, branco: .66, ret: 0, freq: 4, dir: 2, padrao: 3 },
  tecido: { hac: 1, refl: 0, relevo: .06, gasto: 0, passo: 1.05, branco: .52, ret: 0, freq: 12, dir: 1, padrao: 0 }, papel: { hac: .55, refl: 0, relevo: .03, gasto: 0, passo: 1.3, branco: .46, ret: 1, freq: 18, dir: 0, padrao: 0 },
  vitral: { hac: 0, refl: 0, relevo: 0, gasto: 0, passo: 1, branco: .1, ret: 0, freq: 1, dir: 0, padrao: 0 }, cobre: { hac: .9, refl: .85, relevo: .05, gasto: .7, passo: .8, branco: .76, ret: 0, freq: 8, dir: 1, padrao: 0 },
  rocha: { hac: 1.1, refl: 0, relevo: .75, gasto: .35, passo: 1.1, branco: .70, ret: 0, freq: .55, dir: 1, padrao: 4 }, mato: { hac: 1.2, refl: 0, relevo: .5, gasto: .1, passo: .9, branco: .86, ret: 0, freq: 2, dir: 1, padrao: 0 },
  marmore: { hac: 1, refl: .12, relevo: .05, gasto: .5, passo: 1, branco: .66, ret: 0, freq: 2, dir: 0, padrao: 0 }, couro: { hac: 1, refl: .4, relevo: .2, gasto: .6, passo: .8, branco: .8, ret: 0, freq: 14, dir: 0, padrao: 0 },
  luz: { hac: 0, refl: 0, relevo: 0, gasto: 0, passo: 1, branco: 0, ret: 0, freq: 1, dir: 0, padrao: 0 }, vazio: { hac: 0, refl: 0, relevo: 0, gasto: 0, passo: 1, branco: 1, ret: 0, freq: 1, dir: 0, padrao: 0 },
  ferro: { hac: 1.1, refl: .6, relevo: .22, gasto: 1, passo: .85, branco: .78, ret: 0, freq: 10, dir: 0, padrao: 0 }, capa: { hac: 1, refl: 0, relevo: .05, gasto: 0, passo: 1, branco: .40, ret: 0, freq: 12, dir: 1, padrao: 0 },
  neve: { hac: .7, refl: 0, relevo: .25, gasto: 0, passo: 1.4, branco: .42, ret: 1, freq: .7, dir: 0, padrao: 0 }, vidro: { hac: .5, refl: 1, relevo: 0, gasto: .4, passo: .9, branco: .4, ret: 0, freq: 1, dir: 1, padrao: 0 },
}
// vão como uniformes: tabelas constantes indexadas são copiadas a cada píxel pelo Direct3D
const L = MATERIAIS.map((n) => (n ? TINTAS[n] : TINTAS.pedra)), arr = (g: (m: M) => number[]) => ({ value: new Float32Array(L.flatMap(g)) })
export const TABELA = `uniform vec4 MA[${L.length}],MB[${L.length}],MC[${L.length}];`
export const U_TABELA = { MA: arr((m) => [m.hac, m.refl, m.relevo, m.gasto]), MB: arr((m) => [m.passo, m.branco, m.ret, m.freq]), MC: arr((m) => [m.dir, m.padrao, 0, 0]) }
