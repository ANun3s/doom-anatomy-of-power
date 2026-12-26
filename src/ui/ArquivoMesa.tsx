import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import type { Diretor } from '../motor/diretor'
import { ARQUIVO, CATEGORIAS, type Categoria } from '../data/arquivo'
import { posicoes, incl } from '../motor/mesaDocs'
import { url } from '../motor/chapas'
import { lim } from '../motor/roteiro'
import { vivo } from '../motor/estado'
import { useTempo } from './registo'
import { Legenda } from './Texto'
import { efeitos, somLigado } from '../motor/som'
gsap.registerPlugin(Flip)
export function ArquivoMesa({ dir, ativo }: { dir: Diretor; ativo: boolean }) {
  const mesa = useRef<HTMLDivElement>(null), refs = useRef<(HTMLButtonElement | null)[]>([]), painel = useRef<HTMLElement>(null), fechaBtn = useRef<HTMLButtonElement>(null)
  const [aberto, setAberto] = useState<number | null>(null), [cat, setCat] = useState<Categoria | null>(null), [zoom, setZoom] = useState(false), [nota, setNota] = useState(false), [vis, setVis] = useState(false), [t, setT] = useState(0)
  const pos = useMemo(() => { void t; return posicoes(innerWidth, innerHeight, innerWidth / innerHeight < .86) }, [t]), solto = useRef(ARQUIVO.map(() => ({ x: 0, y: 0, r: 0 }))), antes = useRef<number | null>(null)
  useEffect(() => { const f = () => setT((n) => n + 1); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const aplicar = useCallback((i: number) => { const el = refs.current[i], p = pos[i], s = solto.current[i]; if (el && antes.current !== i) gsap.set(el, { x: p.x + s.x, y: p.y + s.y, rotation: p.r + s.r, xPercent: -50, yPercent: -50 }) }, [pos])
  useEffect(() => { ARQUIVO.forEach((_, i) => aplicar(i)) }, [aplicar])
  // a mesa sobe com a câmara e, ao sair, as folhas viram-se e dão lugar às realidades
  useTempo(8, -1, 1.6, (u) => { const m = mesa.current; if (!m) return; const v = u > -.985; if (v !== vis) setVis(v); const e = vivo.calmo ? { rx: 0, y: 0, z: 0 } : incl(Math.min(0, u)); m.style.perspective = dir.prelo.dist + 'px'; const f = m.firstElementChild as HTMLElement; f.style.transform = u >= 0 && u <= 1 ? 'none' : `translate3d(0,${(e.y * vivo.H).toFixed(1)}px,${(e.z * vivo.H).toFixed(1)}px) rotateX(${e.rx.toFixed(2)}deg)`
    if (u > 1) { if (antes.current !== null) fechar(false); refs.current.forEach((el, i) => { if (!el) return; const p = pos[i], k = lim((u - 1) * 2.3 - (i % 5) * .09); const s = solto.current[i]; s.x *= 1 - k * .3; s.y *= 1 - k * .3; el.style.transform = `translate(-50%,-50%) translate3d(${p.x + s.x}px,${p.y + s.y}px,${-k * vivo.H * .3}px) rotate(${p.r + s.r}deg) rotateY(${(i % 2 ? 1 : -1) * k * 90}deg)`; el.style.visibility = k >= 1 ? 'hidden' : '' }); mexido.current = true }
    else if (mexido.current) { mexido.current = false; refs.current.forEach((el, i) => { if (el) { el.style.visibility = ''; el.style.transform = ''; aplicar(i) } }) } })
  const mexido = useRef(false)
  const trocar = (de: number | null, para: number | null, anim = true) => {
    const alvos = [de, para].filter((x): x is number => x !== null).map((i) => refs.current[i]!), st = Flip.getState(alvos, { props: 'boxShadow' }); alvos.forEach((a) => gsap.killTweensOf(a))
    if (de !== null) { const el = refs.current[de]!; el.classList.remove('aberta'); antes.current = null; aplicar(de) }
    if (para !== null) { const el = refs.current[para]!; antes.current = para; el.classList.add('aberta'); gsap.set(el, { clearProps: 'transform' }) }
    if (anim && !vivo.calmo) Flip.from(st, { duration: para !== null ? .62 : .42, ease: 'prensa', absolute: false, scale: true, zIndex: 40 })
    refs.current.forEach((el, i) => { if (!el || i === para || i === de) return; const p = pos[i], s = solto.current[i], k = para === null ? 1 : 1.16, d = Math.hypot(p.x, p.y) || 1; gsap.to(el, { x: p.x * k + s.x + (para === null ? 0 : p.x / d * 26), y: p.y * k + s.y + (para === null ? 0 : p.y / d * 20), scale: para === null ? 1 : .9, duration: vivo.calmo ? 0 : .5, ease: 'pena', overwrite: 'auto' }) })
  }
  const abrir = (i: number) => { trocar(antes.current, i); setAberto(i); setZoom(false); setNota(false); dir.travar(true); dir.arquivo.foco = 1; if (somLigado()) efeitos.papel(); requestAnimationFrame(() => fechaBtn.current?.focus({ preventScroll: true })) }
  const fechar = (anim = true) => { const i = antes.current; if (i === null) return; trocar(i, null, anim); setAberto(null); setZoom(false); dir.travar(false); dir.arquivo.foco = 0; if (somLigado()) efeitos.folha(); refs.current[i]?.focus({ preventScroll: true }) }
  const passar = (d: number) => { const l = ARQUIVO.map((_, i) => i).filter((i) => !cat || ARQUIVO[i].cat === cat), k = l.indexOf(antes.current ?? l[0]); abrir(l[(k + d + l.length) % l.length]) }
  useEffect(() => { if (aberto === null) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); fechar() } else if (e.key === 'ArrowRight') passar(1); else if (e.key === 'ArrowLeft') passar(-1); else if (e.key === 'Tab') { const f = [...painel.current!.querySelectorAll<HTMLElement>('button')], a = document.activeElement as HTMLElement, i = f.indexOf(a); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus() } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) })
  // arrasto: a folha segue o dedo 1:1, inclina com a velocidade e desliza um pouco ao soltar
  const pega = useRef<{ i: number; x: number; y: number; ox: number; oy: number; vx: number; vy: number; t: number; moveu: boolean } | null>(null)
  const baixo = (i: number) => (e: React.PointerEvent) => { if (e.button || (antes.current !== null && antes.current !== i)) return; const s = solto.current[i], el = refs.current[i]!; gsap.killTweensOf(s); if (antes.current === i) { if (!zoom) return; const im = el.firstElementChild as HTMLElement; s.r = 0; pega.current = { i, x: e.clientX, y: e.clientY, ox: +(im.dataset.x ?? 0), oy: +(im.dataset.y ?? 0), vx: 0, vy: 0, t: e.timeStamp, moveu: false } } else pega.current = { i, x: e.clientX, y: e.clientY, ox: s.x, oy: s.y, vx: 0, vy: 0, t: e.timeStamp, moveu: false }; if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId) }
  const move = (e: React.PointerEvent) => { const p = pega.current; if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.moveu && Math.hypot(dx, dy) < 6) return; p.moveu = true; const el = refs.current[p.i]!, dt = Math.max(8, e.timeStamp - p.t); p.t = e.timeStamp
    if (antes.current === p.i) { const im = el.firstElementChild as HTMLElement, L = el.clientWidth * .55, A = el.clientHeight * .55, x = Math.max(-L, Math.min(L, p.ox + dx)), y = Math.max(-A, Math.min(A, p.oy + dy)); im.dataset.x = String(x); im.dataset.y = String(y); im.style.transform = `translate(${x}px,${y}px) scale(2.1)`; return }
    const s = solto.current[p.i], nx = p.ox + dx, ny = p.oy + dy; p.vx = p.vx * .7 + (nx - s.x) / dt * .3; p.vy = p.vy * .7 + (ny - s.y) / dt * .3; s.x = nx; s.y = ny; s.r += (Math.max(-14, Math.min(14, p.vx * 9)) - s.r) * .3; el.style.zIndex = '30'; aplicar(p.i) }
  const cima = () => { const p = pega.current; pega.current = null; if (!p?.moveu || antes.current === p.i) return; const s = solto.current[p.i], q = pos[p.i], X = innerWidth * .46, Y = innerHeight * .42, L = (v: number, m: number) => Math.max(-m, Math.min(m, v)); gsap.to(s, { x: L(q.x + s.x + p.vx * 130, X) - q.x, y: L(q.y + s.y + p.vy * 130, Y) - q.y, r: s.r * .35, duration: vivo.calmo ? 0 : .55, ease: 'pena', onUpdate: () => aplicar(p.i) }); clique.current = true; setTimeout(() => { clique.current = false }, 60) }
  const clique = useRef(false), d = aberto === null ? null : ARQUIVO[aberto]
  const ampliar = () => { const im = refs.current[aberto!]?.firstElementChild as HTMLElement, z = !zoom; setZoom(z); im.dataset.x = im.dataset.y = '0'; im.style.transform = z ? 'scale(2.1)' : '' }
  useEffect(() => { if (aberto === null || !zoom) refs.current.forEach((r) => { const im = r?.firstElementChild as HTMLElement | undefined; if (im) im.style.transform = '' }) }, [aberto, zoom])
  return <div className="arquivo" data-lendo={aberto !== null ? '1' : '0'}>
    <div className="mesa" ref={mesa} inert={!ativo || undefined}><div className="mesa-plano">{vis && ARQUIVO.map((a, i) => <button key={a.img} ref={(r) => { const novo = r && !refs.current[i]; refs.current[i] = r; if (novo) aplicar(i) }} className="folha" style={{ width: pos[i].w, height: pos[i].h, '--ar': i === 0 || i === 10 ? '4/3' : '3/4' } as React.CSSProperties} data-apagada={cat && a.cat !== cat ? '1' : '0'} aria-label={a.cat ? `${a.titulo}, ${a.cat}. Abrir documento` : 'Folha sem identificação. Abrir documento'} aria-expanded={aberto === i} data-cursor={aberto === i ? (zoom ? 'Arrastar' : '') : 'Ler'} onPointerDown={baixo(i)} onPointerMove={move} onPointerUp={cima} onPointerCancel={cima} onClick={() => { if (clique.current || pega.current?.moveu) return; if (aberto === i) { if (!zoom) ampliar() } else if (aberto === null) abrir(i) }}><img src={url(a.img, 'webp')} alt="" draggable={false} decoding="async" /></button>)}</div></div>
    <Legenda cap={8} de={.0} ate={.46} className="p-arq1">Cada documento guarda uma tentativa de vencer os limites da existência. E cada tentativa revela um pouco mais do homem por trás da armadura.</Legenda>
    <div className="categorias" role="group" aria-label="Filtrar documentos" inert={!ativo || aberto !== null || undefined} data-ativo={ativo ? '1' : '0'}>{CATEGORIAS.map((c) => <button key={c} aria-pressed={cat === c} onClick={() => { setCat(cat === c ? null : c); if (somLigado()) efeitos.carimbo() }}>{c}</button>)}</div>
    {d && <aside ref={painel} className="leitura" role="dialog" aria-modal="true" aria-label={d.titulo}><h3>{d.titulo}</h3><h4>Texto autoral</h4><p className="prosa">{d.prosa}</p><div className="fato"><h4>{d.cat ? 'Fato dos quadrinhos' : 'Fora dos quadrinhos'}</h4><p>{d.fato}</p><p className="fonte">{d.fonte}</p></div>{d.nota && nota && <p className="nota">{d.nota}</p>}<div className="leitura-acoes"><button ref={fechaBtn} onClick={() => fechar()}>Fechar</button><button onClick={ampliar} aria-pressed={zoom}>{zoom ? 'Reduzir' : 'Ampliar'}</button>{d.nota && <button aria-expanded={nota} onClick={() => setNota(!nota)}>Ver margem</button>}<button onClick={() => passar(1)}>Próxima folha</button></div></aside>}
  </div>
}
