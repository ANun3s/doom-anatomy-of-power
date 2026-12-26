import gsap from 'gsap'
import { faixa } from './roteiro'
// Estado vivo partilhado: scroll, velocidade amortecida, ponteiro e preferências.
export const vivo = { s: 0, tempo: 0, dt: .016, vel: 0, velBruta: 0, mx: 0, my: 0, px: 0, py: 0, W: 1, H: 1, dpr: 1, retrato: false, calmo: false, qualidade: 1, divisao: 0, u: new Float32Array(12) }
export type Vivo = typeof vivo
let antes = 0
export function respirar(s: number, dt: number) {
  const v = vivo; v.dt = dt; v.tempo += v.calmo ? 0 : dt
  const bruta = (s - antes) / Math.max(dt, .004); antes = s; v.s = s
  // amortecimento independente da taxa de quadros: sobe depressa, assenta devagar
  const alvo = v.calmo || Math.abs(bruta) > 40 ? 0 : Math.max(-4, Math.min(4, bruta)); v.velBruta = bruta
  v.vel += (alvo - v.vel) * (1 - Math.exp(-dt * (Math.abs(alvo) > Math.abs(v.vel) ? 9 : 3.2)))
  const k = 1 - Math.exp(-dt * 5); v.px += ((v.calmo ? 0 : v.mx) - v.px) * k; v.py += ((v.calmo ? 0 : v.my) - v.py) * k
}
export const rapidez = () => faixa(Math.abs(vivo.vel), .9, 3.2)
gsap.ticker.lagSmoothing(500, 33)
