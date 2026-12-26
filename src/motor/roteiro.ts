// O roteiro: uma única régua (em alturas de tela) para toda a edição. Funções puras do scroll.
export type Passagem = 'corte' | 'virada' | 'janela' | 'linha' | 'tinta' | 'rasgo' | 'hachura' | 'mesa' | 'profundidade' | 'reticula' | 'colapso'
export interface Capitulo { id: string; num: string; titulo: string; nome: string; corpo: number; sai: Passagem; dur: number; ritmo: number; impacto: number }
// corpo = leitura · dur = duração da passagem para o seguinte · ritmo = intensidade artística (briefing)
export const CAPITULOS: Capitulo[] = [
  { id: 'capa', num: '00', titulo: 'Doom', nome: 'Capa', corpo: .3, sai: 'virada', dur: 1.7, ritmo: .7, impacto: 0 },
  { id: 'latveria', num: '01', titulo: 'Latvéria', nome: 'Latvéria', corpo: 3.4, sai: 'janela', dur: 1.3, ritmo: .85, impacto: .4 },
  { id: 'memorias', num: '02', titulo: 'Antes da máscara', nome: 'Antes da máscara', corpo: 3, sai: 'linha', dur: 1.5, ritmo: .3, impacto: 0 },
  { id: 'experimento', num: '03', titulo: 'O preço do conhecimento', nome: 'O preço do conhecimento', corpo: 3, sai: 'corte', dur: 0, ritmo: .65, impacto: .35 },
  { id: 'ruptura', num: '04', titulo: 'Ruptura', nome: 'Ruptura', corpo: 3.2, sai: 'tinta', dur: 1.2, ritmo: 1, impacto: 1 },
  { id: 'mascara', num: '05', titulo: 'A máscara', nome: 'A máscara', corpo: 3, sai: 'rasgo', dur: 1.1, ritmo: .4, impacto: 0 },
  { id: 'dualidade', num: '06', titulo: 'Ciência e magia', nome: 'Ciência e magia', corpo: 2.8, sai: 'hachura', dur: 1.2, ritmo: .8, impacto: .5 },
  { id: 'soberano', num: '07', titulo: 'O soberano', nome: 'O soberano', corpo: 3.6, sai: 'mesa', dur: 1.4, ritmo: .7, impacto: .6 },
  { id: 'arquivo', num: '08', titulo: 'O arquivo', nome: 'O arquivo', corpo: 1.4, sai: 'profundidade', dur: 1.3, ritmo: .35, impacto: 0 },
  { id: 'multiverso', num: '09', titulo: 'Multiverso', nome: 'Multiverso', corpo: 4.4, sai: 'reticula', dur: 1.2, ritmo: 1, impacto: .9 },
  { id: 'absoluto', num: '10', titulo: 'Absoluto', nome: 'Absoluto', corpo: 3, sai: 'colapso', dur: 1.3, ritmo: .9, impacto: .9 },
  { id: 'fim', num: '11', titulo: 'Doom', nome: 'Contracapa', corpo: .5, sai: 'corte', dur: 0, ritmo: .2, impacto: 0 },
]
export const N = CAPITULOS.length
export interface Trecho { ini: number; corpo0: number; corpo1: number; fim: number }
export function medir(escala = 1): { trechos: Trecho[]; total: number } {
  let s = 0; const trechos: Trecho[] = []
  CAPITULOS.forEach((c, i) => { const ent = i ? CAPITULOS[i - 1].dur * escala : 0, ini = s, corpo0 = s + ent, corpo1 = corpo0 + c.corpo * escala, fim = corpo1 + c.dur * escala; trechos.push({ ini, corpo0, corpo1, fim }); s = corpo1 })
  return { trechos, total: s }
}
export const lim = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const faixa = (v: number, a: number, b: number) => lim((v - a) / (b - a))
export const suave = (v: number, a = 0, b = 1) => { const t = faixa(v, a, b); return t * t * (3 - 2 * t) }
export const sair = (t: number) => 1 - (1 - t) ** 3
// Tempo local: −1→0 a entrar · 0→1 corpo · 1→2 a sair. Contínuo e reversível.
export function local(t: Trecho, s: number) {
  if (s < t.corpo0) return t.corpo0 > t.ini ? lim((s - t.ini) / (t.corpo0 - t.ini)) - 1 : -1
  if (s <= t.corpo1) return (s - t.corpo0) / (t.corpo1 - t.corpo0)
  return 1 + (t.fim > t.corpo1 ? lim((s - t.corpo1) / (t.fim - t.corpo1)) : 1)
}
export interface Momento { a: number; b: number; t: number; tipo: Passagem }
export function momento(trechos: Trecho[], s: number): Momento {
  for (let i = 0; i < N; i++) {
    const t = trechos[i]
    if (s <= t.corpo1 || i === N - 1) return { a: i, b: -1, t: 0, tipo: 'corte' }
    if (s < t.fim) return { a: i, b: i + 1, t: (s - t.corpo1) / (t.fim - t.corpo1), tipo: CAPITULOS[i].sai }
  }
  return { a: N - 1, b: -1, t: 0, tipo: 'corte' }
}
// Câmara de estenope: o que uma camada à profundidade d mostra quando a câmara avança z e desloca (x,y)
export const escalaCamada = (d: number, z: number) => d / Math.max(.0001, d - z)
