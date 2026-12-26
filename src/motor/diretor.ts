import gsap from 'gsap'
import Lenis from 'lenis'
import { Prelo } from './prelo'
import { Capa, Latveria, Memorias } from './capitulos/abertura'
import { Experimento, Ruptura } from './capitulos/ciencia'
import { Mascara, Dualidade, Soberano } from './capitulos/identidade'
import { Arquivo, Multiverso, Absoluto, Fim } from './capitulos/infinito'
import { vivo, respirar } from './estado'
import { limitar, pendentes } from './chapas'
import { marcar } from '../ui/registo'
import { definirNivel, type Nivel } from '../three/loaders/modelos'
import { CAPITULOS, N, lim, momento, type Passagem } from './roteiro'
import { tocar } from './som'
// nível dos modelos: computador em detalhe máximo; telemóvel e ligações poupadas em leve ou médio (?nivel=high|medium|low força)
function escolherNivel(celular: boolean): Nivel {
  const pedido = new URLSearchParams(location.search).get('nivel'); if (pedido === 'high' || pedido === 'medium' || pedido === 'low') return pedido
  const n = navigator as { deviceMemory?: number; connection?: { saveData?: boolean } }; if (celular) return 'low'; return n.connection?.saveData || (n.deviceMemory ?? 8) < 4 ? 'medium' : 'high'
}
// DIRETOR: uma só fonte de tempo (gsap.ticker) move Lenis, a régua, o prelo e o DOM.
export class Diretor {
  prelo: Prelo; lenis: Lenis; capa = new Capa(); arquivo = new Arquivo(); atual = -1; medidas = { quadros: 0, lentos: 0 }
  private ouv = new Set<(cap: number) => void>(); private ouvS = new Set<(s: number, total: number) => void>(); private fora: (() => void)[] = []; private viajando = false; travado = false
  constructor(canvas: HTMLCanvasElement, public celular: boolean) {
    vivo.calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; limitar(celular ? 1200 : 4096); 
    const p = this.prelo = new Prelo(canvas, celular); definirNivel(escolherNivel(celular)); const lab = new Experimento()
    p.cenas = [this.capa, new Latveria(), new Memorias(), lab, new Ruptura(lab), new Mascara(), new Dualidade(), new Soberano(), this.arquivo, new Multiverso(), new Absoluto(), new Fim()]
    this.dprMax = Math.min(devicePixelRatio || 1, celular ? 1.6 : 1.5); this.dpr = this.dprMax
    history.scrollRestoration = 'manual'
    this.lenis = new Lenis({ autoRaf: false, lerp: vivo.calmo ? 1 : .085, wheelMultiplier: .9, syncTouch: false, smoothWheel: !vivo.calmo })
    this.medir(); let tm = 0, lw = innerWidth; const re = () => { if (celular && innerWidth === lw && Math.abs(innerHeight - vivo.H) < 130) return; lw = innerWidth; clearTimeout(tm); tm = window.setTimeout(() => { const s = vivo.s; this.medir(); this.lenis.resize(); this.lenis.scrollTo(s * vivo.H, { immediate: true, force: true }) }, 120) }
    const mv = (e: PointerEvent) => { if (e.pointerType === 'mouse') { vivo.mx = e.clientX / innerWidth * 2 - 1; vivo.my = e.clientY / innerHeight * 2 - 1 } }
    const mq = matchMedia('(prefers-reduced-motion: reduce)'), rm = () => { vivo.calmo = mq.matches; this.lenis.options.lerp = mq.matches ? 1 : .085; this.lenis.options.smoothWheel = !mq.matches }
    addEventListener('resize', re); addEventListener('pointermove', mv, { passive: true }); mq.addEventListener('change', rm); gsap.ticker.add(this.passo)
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.aoPerder?.() })
    this.fora.push(() => removeEventListener('resize', re), () => removeEventListener('pointermove', mv), () => mq.removeEventListener('change', rm), () => gsap.ticker.remove(this.passo), () => clearTimeout(tm), () => this.lenis.destroy(), () => p.r.dispose())
  }
  aoPerder?: () => void; dpr: number; dprMax: number
  medir() { const W = innerWidth, H = innerHeight; document.documentElement.style.setProperty('--vh', H + 'px'); document.documentElement.style.setProperty('--regua', (this.prelo.total * H + H) + 'px'); this.prelo.medida(W, H, this.dpr); const m = (this.prelo.cenas[5] as Mascara).m, st = document.documentElement.style; st.setProperty('--mx', m.x + 'px'); st.setProperty('--my', -m.y + 'px'); st.setProperty('--mh', m.h + 'px'); const f = (this.prelo.cenas[11] as Fim).r; st.setProperty('--fx', f.x + 'px'); st.setProperty('--fy', -f.y + 'px'); st.setProperty('--fh', f.h + 'px'); document.documentElement.dataset.ret = vivo.retrato ? '1' : '0' }
  private soma = 0; private n = 0; private boas = 0
  private passo = (_t: number, ms: number) => {
    const dt = Math.min(.1, ms / 1000); if (document.hidden) return
    this.lenis.raf(performance.now()); const s = lim(this.lenis.scroll / vivo.H, 0, this.prelo.total); respirar(s, dt)
    this.prelo.quadro(s); marcar(vivo.u); this.recorteCapa(); for (const f of this.ouvS) f(s, this.prelo.total)
    const m = momento(this.prelo.trechos, s), cap = m.b >= 0 && m.t > .5 ? m.b : m.a; if (cap !== this.atual) { const de = this.atual; this.atual = cap; document.documentElement.dataset.cap = CAPITULOS[cap].id; for (const f of this.ouv) f(cap); if (de >= 0 && !this.viajando) tocar(CAPITULOS[Math.min(de, cap)].sai) }
    // DPR adaptativo: mede em janelas de ~45 quadros e só mexe devagar
    this.medidas.quadros++; if (ms > 34) this.medidas.lentos++; if (this.capa.abre >= 1 && !pendentes() && ms < 200) { this.soma += ms; if (++this.n >= 45) { const med = this.soma / this.n; this.soma = this.n = 0; if (med > 21 && this.dpr > .72) { this.dpr = Math.max(.7, this.dpr * .87); this.boas = 0; this.ajustar() } else if (med < 13 && this.dpr < this.dprMax) { if (++this.boas > 14) { this.dpr = Math.min(this.dprMax, this.dpr * 1.12); this.boas = 0; this.ajustar() } } else this.boas = 0 } }
  }
  private ajustar() { this.prelo.medida(vivo.W, vivo.H, this.dpr) }
  secaoCapa: HTMLElement | null = null
  private recorteCapa() { // o texto da capa é cortado exactamente na linha do vinco
    const el = this.secaoCapa; if (!el) return; const u = vivo.u[0], t = u > 1 ? u - 1 : 0; if (vivo.calmo) { el.style.clipPath = ''; return } if (t >= .8) { el.style.clipPath = 'inset(0 100% 0 0)'; return }
    const v = this.prelo.vinco(.035 + t * .965), { W, H } = vivo; let pol: [number, number][] = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]; const f = (p: [number, number]) => p[0] * v.dx + p[1] * v.dy - v.eixo, o: [number, number][] = []; pol.forEach((p, i) => { const q = pol[(i + 1) % 4], a = f(p), b = f(q); if (a <= 0) o.push(p); if (a * b < 0) { const k = a / (a - b); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]) } })
    el.style.clipPath = o.length > 2 ? `polygon(${o.map(([x, y]) => `${(x + W / 2).toFixed(1)}px ${(H / 2 - y).toFixed(1)}px`).join(',')})` : 'inset(0 100% 0 0)'
  }
  async abrir() { // espera só o essencial da capa
    this.capa.carregar(); const t0 = performance.now(); while (!this.capa.pronta && performance.now() - t0 < 12000) await new Promise((r) => setTimeout(r, 30))
    const cap = Math.max(0, CAPITULOS.findIndex((c) => '#' + c.id === location.hash)); if (cap > 0) { this.capa.abre = 1; this.prelo.abertura = 1; this.lenis.scrollTo(this.alvo(cap), { immediate: true, force: true }); return true }
    if (vivo.calmo) { void this.prelo.aquecer([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], () => !this.fechado); this.capa.abre = 1; this.prelo.abertura = 1; return true }
    void this.prelo.aquecer([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], () => !this.fechado); gsap.to(this.capa, { abre: 1, duration: 1.7, ease: 'none' }); gsap.to(this.prelo, { abertura: 1, duration: 1.2, delay: 1.5, ease: 'none' }); return false
  }
  alvo(i: number) { const t = this.prelo.trechos[i]; return (i === 0 ? 0 : t.corpo0 + (t.corpo1 - t.corpo0) * [0, .10, .06, .10, .02, .10, .12, .04, .12, .10, .36, .2][i]) * vivo.H }
  // salto directo: a tinta cobre a página e abre no destino
  async irPara(i: number, tipo: Passagem = 'tinta') {
    if (this.viajando) return; if (i === this.atual && tipo === 'tinta') { this.lenis.start(); this.lenis.scrollTo(this.alvo(i), { immediate: true, force: true }); return }
    this.viajando = true; const p = this.prelo, c = p.cenas[i]; c.carregar(); const t0 = performance.now(); while (!c.pronta && performance.now() - t0 < 6000) await new Promise((r) => setTimeout(r, 30))
    const s = this.alvo(i) / vivo.H, tr = p.trechos[i]; p.uDestino = lim((s - tr.corpo0) / (tr.corpo1 - tr.corpo0)); this.lenis.stop(); tocar(tipo)
    if (vivo.calmo) this.lenis.scrollTo(s * vivo.H, { immediate: true, force: true }); else { const f = { t: 0 }; document.documentElement.dataset.viagem = '1'; await gsap.to(f, { t: 1, duration: tipo === 'virada' ? 1.5 : .9, ease: tipo === 'virada' ? 'power2.inOut' : 'power1.inOut', onUpdate: () => { p.forcar = { de: Math.max(0, this.atual), para: i, t: f.t, tipo } } }); this.lenis.scrollTo(s * vivo.H, { immediate: true, force: true }); respirar(s, .016) }
    p.forcar = null; delete document.documentElement.dataset.viagem; if (!this.travado) this.lenis.start(); this.viajando = false; history.replaceState(null, '', '#' + CAPITULOS[i].id)
  }
  travar(v: boolean) { this.travado = v; if (v) this.lenis.stop(); else this.lenis.start() }
  aoCapitulo(f: (c: number) => void) { this.ouv.add(f); if (this.atual >= 0) f(this.atual); return () => { this.ouv.delete(f) } }
  aoRolar(f: (s: number, t: number) => void) { this.ouvS.add(f); return () => { this.ouvS.delete(f) } }
  private fechado = false
  fechar() { this.fechado = true; this.fora.forEach((f) => f()) }
}
export { N }
