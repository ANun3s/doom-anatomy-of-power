import { describe, it, expect } from 'vitest'
import { CAPITULOS, N, medir, momento, local } from '../src/motor/roteiro'
import { estilhacar } from '../src/motor/estilhacos'
import { posicoes, incl } from '../src/motor/mesaDocs'
import { ARQUIVO, CATEGORIAS } from '../src/data/arquivo'
describe('roteiro', () => {
  for (const esc of [1, .8]) { const { trechos: t, total } = medir(esc)
    it(`cobre a régua sem buracos (escala ${esc})`, () => { expect(t).toHaveLength(N); for (let i = 1; i < N; i++) { expect(t[i].corpo0).toBeGreaterThanOrEqual(t[i - 1].corpo1); expect(t[i].corpo1).toBeGreaterThan(t[i].corpo0) } expect(t[N - 1].corpo1).toBeLessThanOrEqual(total + 1e-6) })
    it('é contínuo e reversível', () => { let a = momento(t, 0); for (let s = 0; s <= total; s += .002) { const m = momento(t, s); expect(m).toEqual(momento(t, s)); if (m.a === a.a && m.b === a.b) expect(Math.abs(m.t - a.t)).toBeLessThan(.02); expect(m.a - a.a).toBeLessThanOrEqual(1); a = m } expect(a.a).toBe(N - 1) })
    it('o tempo local nunca anda para trás', () => { for (const x of t) { let p = -9; for (let s = 0; s <= total; s += .01) { const u = local(x, s); expect(u).toBeGreaterThanOrEqual(p - 1e-9); p = u } } }) }
  it('onze passagens, todas diferentes', () => { const s = CAPITULOS.slice(0, -1).map((c) => c.sai); expect(new Set(s).size).toBe(11) })
})
describe('estilhaços', () => { it('cobrem a página inteira, entre 12 e 24', () => { for (const [r, n] of [[1.6, 21], [.46, 16]]) { const e = estilhacar(r, n, 5); expect(e.length).toBeGreaterThanOrEqual(12); expect(e.length).toBeLessThanOrEqual(24); const area = e.reduce((s, { pol }) => s + Math.abs(pol.reduce((a, p, i) => { const q = pol[(i + 1) % pol.length]; return a + p[0] * q[1] - q[0] * p[1] }, 0) / 2), 0); expect(area).toBeCloseTo(r, 2) } }) })
describe('arquivo', () => {
  it('12 documentos com texto autoral, facto e fonte; um secreto', () => { expect(ARQUIVO).toHaveLength(12); expect(ARQUIVO.filter((d) => d.cat === null)).toHaveLength(1); for (const d of ARQUIVO) { expect(d.prosa && d.fato && d.fonte).toBeTruthy() } for (const c of CATEGORIAS) expect(ARQUIVO.some((d) => d.cat === c)).toBe(true) })
  it('as folhas ficam alcançáveis em todos os formatos', () => { for (const [W, H] of [[1920, 1080], [1280, 720], [1024, 768], [768, 1024], [375, 812]]) for (const p of posicoes(W, H, W / H < .86)) { expect(Math.abs(p.x)).toBeLessThan(W / 2); expect(Math.abs(p.y)).toBeLessThan(H / 2) } })
  it('a mesa acaba plana', () => { const e = incl(0); expect(Math.abs(e.rx) + Math.abs(e.y) + Math.abs(e.z)).toBeLessThan(1e-6) })
})
