import { useMemo, useRef } from 'react'
import { useTempo } from './registo'
import { faixa, sair, suave } from '../motor/roteiro'
interface T { d: string; a: number; b: number; w: number; v?: boolean }
const cir = (x: number, y: number, r: number) => `M${x} ${y - r}A${r} ${r} 0 1 1 ${x - .1} ${y - r}`
// A linha de tinta que sai da estrada, ramifica e desenha as máquinas (stroke-dashoffset).
export function LinhaDeTinta() {
  const g = useRef<SVGGElement>(null), svg = useRef<SVGSVGElement>(null)
  const ts = useMemo<T[]>(() => { const cx = 800, cy = 450 - .008 * 927, r: T[] = [
    { d: `M842 760C700 700 1010 640 860 560C760 500 640 610 ${cx} ${cy + 236}`, a: 0, b: .34, w: 4.5 }, { d: `M860 640C1010 700 1120 560 1290 640S1420 560 1430 700`, a: .16, b: .46, w: 3 }, { d: `M790 600C640 640 560 500 330 620S170 600 176 700`, a: .18, b: .48, w: 3 }]
    for (const [k, R] of [.262, .236, .146, .04].entries()) r.push({ d: cir(cx, cy, R * 927), a: .30 + k * .06, b: .62 + k * .06, w: k % 2 ? 2 : 3, v: k === 1 })
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; r.push({ d: `M${cx + Math.cos(a) * 40} ${cy + Math.sin(a) * 40}L${cx + Math.cos(a) * 218} ${cy + Math.sin(a) * 218}`, a: .5 + i * .015, b: .72 + i * .015, w: 1.6 }) }
    for (const s of [-1, 1]) { const x = cx + s * 650; r.push({ d: `M${x} 700V250M${x - 60} 700H${x + 60}`, a: .42, b: .66, w: 2.4 }, { d: Array.from({ length: 13 }, (_, i) => `M${x - 46} ${300 + i * 28}h92`).join(''), a: .5, b: .84, w: 2 }, { d: `M${x - 88} 236a88 26 0 1 0 176 0a88 26 0 1 0 -176 0`, a: .56, b: .8, w: 2.4 }, { d: `M${cx + s * 268} 420H${cx + s * 480}V${s > 0 ? 330 : 380}H${x}`, a: .46, b: .78, w: 2, v: true }) }
    r.push({ d: 'M60 838H1540M60 826v24M1540 826v24', a: .5, b: .8, w: 1.4 }, { d: 'M800 40V860M60 450H1540', a: .3, b: .7, w: 1, v: true }); return r }, [])
  const pinta = (t: number, op: number) => { const s = svg.current, el = g.current; if (!s || !el) return; s.style.visibility = t > 0 && op > .01 ? 'visible' : 'hidden'; s.style.opacity = String(op); if (t > 0) for (let i = 0; i < ts.length; i++) (el.children[i] as SVGElement).style.strokeDashoffset = String(1 - sair(faixa(t, ts[i].a, ts[i].b))) }
  useTempo(2, .94, 1.999, (u, d) => pinta(faixa(u, .95, 1.98), d ? 1 : 0)); useTempo(3, 0, .4, (u, d) => pinta(1, d ? 1 - suave(u, .10, .34) : 0))
  return <svg ref={svg} className="tracado" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g ref={g}>{ts.map((p, i) => <path key={i} d={p.d} pathLength={1} strokeWidth={p.w} className={p.v ? 'v' : ''} />)}</g></svg>
}
// A planta: linhas técnicas viram arquitectura; o papel deita-se e as paredes sobem.
export function Planta() {
  const svg = useRef<SVGSVGElement>(null), g = useRef<SVGGElement>(null)
  const ts = useMemo<T[]>(() => { const r: T[] = [{ d: 'M300 860V60H900V860M340 860V100H860V860', a: 0, b: .5, w: 4 }, { d: 'M600 20V880', a: .05, b: .5, w: 1.4, v: true }]; for (let i = 0; i < 5; i++) { const y = 780 - i * 150; for (const x of [380, 820]) r.push({ d: cir(x, y, 26) + cir(x, y, 15), a: .2 + i * .05, b: .5 + i * .05, w: 2.6 }); r.push({ d: `M380 ${y}Q600 ${y - 110} 820 ${y}M380 ${y}L820 ${y - 150}M820 ${y}L380 ${y - 150}`, a: .28 + i * .05, b: .7 + i * .05, w: 1.5, v: i % 2 === 0 }) } r.push({ d: 'M480 190h240v-50h-240zM510 140v-24h180v24M560 116v-40h80v40', a: .5, b: .85, w: 3 }); return r }, [])
  const f = (t: number, op: number) => { const s = svg.current, el = g.current; if (!s || !el) return; const v = t > .02 && op > .01; s.style.visibility = v ? 'visible' : 'hidden'; if (!v) return; const d = suave(t, .30, .98); s.style.transform = `translate(-50%,-50%) translateY(${d * 33}vh) rotateX(${d * 79}deg) scale(${1 + d * 1.1})`; s.style.opacity = String(op); for (let i = 0; i < ts.length; i++) (el.children[i] as SVGElement).style.strokeDashoffset = String(1 - sair(faixa(t, ts[i].a * .7, ts[i].b * .7))) }
  useTempo(6, .96, 1.999, (u, d) => f(faixa(u, .98, 1.98), d ? 1 : 0)); useTempo(7, 0, .2, (u, d) => f(1, d ? 1 - suave(u, 0, .12) : 0))
  return <div className="planta" aria-hidden="true"><svg ref={svg} viewBox="0 0 1200 900"><g ref={g}>{ts.map((p, i) => <path key={i} d={p.d} pathLength={1} strokeWidth={p.w} className={p.v ? 'v' : ''} />)}</g></svg></div>
}
// Chamadas técnicas da máscara, alinhadas à ilustração por variáveis CSS.
const CH = [{ d: 'M-150 -115L-330 -210H-440', x: -1.0, y: -.27, t: 'Arcada: a sombra chega antes do olhar', n: 'a' }, { d: 'M60 250L300 200H420', x: .78, y: .253, t: 'Grelha: a voz passa, o rosto não', n: 'b' }, { d: 'M205 -330L330 -430H420', x: .78, y: -.56, t: 'Junta soldada por dentro', n: 'c' }]
export function Chamadas() {
  const g = useRef<SVGGElement>(null), ps = useRef<HTMLUListElement>(null)
  useTempo(5, -.1, 1.02, (u) => { CH.forEach((_, i) => { const t = faixa(u, .10 + i * .07, .22 + i * .07) * (1 - faixa(u, .97, 1)); const p = g.current?.children[i] as SVGElement; if (p) p.style.strokeDashoffset = String(1 - sair(t)); const l = ps.current?.children[i] as HTMLElement; if (l) l.dataset.on = t > .7 ? '1' : '0' }) })
  return <div className="chamadas"><svg viewBox="-600 -600 1200 1200" aria-hidden="true"><g ref={g}>{CH.map((c) => <path key={c.n} d={c.d} pathLength={1} />)}</g></svg><ul ref={ps}>{CH.map((c) => <li key={c.n} style={{ '--x': c.x, '--y': c.y } as React.CSSProperties} className={c.x > 0 ? 'dir' : ''}><b>{c.n}</b> {c.t}</li>)}</ul></div>
}
