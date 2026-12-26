import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { useJanela } from './registo'
import { useBolso } from './bolso'
import { vivo } from '../motor/estado'
gsap.registerPlugin(SplitText, CustomEase)
CustomEase.create('prensa', '0.77,0,0.175,1'); CustomEase.create('pena', '0.23,1,0.32,1')
// Caixa narrativa de HQ. Entra por máscara (CSS, interrompível); a ordem é a da leitura.
export function Legenda({ cap, de: d0, ate: a0, bolso, modo = 'risco', className = '', children }: { cap: number; de: number; ate: number; bolso?: [number, number]; modo?: 'risco' | 'corte' | 'diagonal'; className?: string; children: ReactNode }) {
  const ret = useBolso(), [de, ate] = ret && bolso ? bolso : [d0, a0], r = useJanela<HTMLDivElement>(cap, de, ate); return <div ref={r} className={`legenda ${className}`} data-modo={modo}><p>{children}</p></div>
}
export type Estilo = 'impressao' | 'tecnico' | 'fratura' | 'gravura' | 'esquerda' | 'direita' | 'monumento' | 'carimbo' | 'impacto'
// Cada título tem o seu gesto. O SplitText refaz-se com a largura e com as fontes.
const GESTOS: Record<Estilo, (s: SplitText, el: HTMLElement) => gsap.core.Timeline> = {
  impressao: (s) => gsap.timeline().fromTo(s.chars, { clipPath: 'inset(0 0 100% 0)', y: (i) => [-7, 4, -3, 8, -5][i % 5], rotation: (i) => [1.6, -1.2, .7, -1.8][i % 4] }, { clipPath: 'inset(-20% -10% -25% -10%)', y: (i) => [0, 1.5, -1, .5][i % 4], rotation: (i) => [.3, -.4, .2, 0][i % 4], duration: .7, ease: 'pena', stagger: { each: .032, from: 'start' } }),
  tecnico: (s, el) => gsap.timeline().fromTo(el, { '--fio': 0 }, { '--fio': 1, duration: .8, ease: 'prensa' }, 0).fromTo(s.words, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(-20% -4% -25% -4%)', duration: .75, ease: 'prensa', stagger: .07 }, .18),
  fratura: (s) => gsap.timeline().fromTo(s.chars, { yPercent: (i) => (i % 2 ? 108 : -108), rotation: (i) => (i % 2 ? 9 : -7), clipPath: 'polygon(0 0,100% 30%,100% 30%,0 0)' }, { yPercent: 0, rotation: 0, clipPath: 'polygon(-10% -20%,110% -20%,110% 125%,-10% 125%)', duration: .95, ease: 'prensa', stagger: { each: .03, from: 'center' } }),
  gravura: (s) => gsap.timeline().fromTo(s.chars, { clipPath: 'inset(50% 0 50% 0)', scaleY: 1.25 }, { clipPath: 'inset(-20% -10% -25% -10%)', scaleY: 1, duration: .9, ease: 'prensa', stagger: .045 }),
  esquerda: (s) => gsap.timeline().fromTo(s.chars, { xPercent: -120, clipPath: 'inset(0 0 0 100%)' }, { xPercent: 0, clipPath: 'inset(-20% -10% -25% -10%)', duration: .8, ease: 'prensa', stagger: { each: .03, from: 'end' } }),
  direita: (s) => gsap.timeline().fromTo(s.chars, { yPercent: (i) => 40 * Math.sin(i * 1.9), rotation: (i) => 24 * Math.sin(i * 2.3), clipPath: 'inset(0 100% 0 0)' }, { yPercent: 0, rotation: 0, clipPath: 'inset(-20% -10% -25% -10%)', duration: .95, ease: 'pena', stagger: .04 }),
  monumento: (s) => gsap.timeline().fromTo(s.lines, { yPercent: 155 }, { yPercent: 0, duration: 1.35, ease: 'prensa', stagger: .07 }),
  carimbo: (s, el) => gsap.timeline().fromTo(el, { scale: 1.32, rotation: -7, clipPath: 'inset(0 0 100% 0)' }, { scale: 1, rotation: -2.2, clipPath: 'inset(-20% -10% -25% -10%)', duration: .42, ease: 'power4.in' }).fromTo(s.chars, { y: 0 }, { y: (i) => [1, -1, 0, 2][i % 4], duration: .12 }, .42),
  impacto: (s) => gsap.timeline().fromTo(s.words, { yPercent: 150, rotation: 2.2 }, { yPercent: 0, rotation: 0, duration: .9, ease: 'prensa', stagger: .06 }),
}
export function Titulo({ cap, de: d0, ate: a0, bolso, estilo, como: C = 'h2', className = '', children }: { cap: number; de: number; ate: number; bolso?: [number, number]; estilo: Estilo; como?: 'h2' | 'p'; className?: string; children: string }) {
  const ret = useBolso(), [de, ate] = ret && bolso ? bolso : [d0, a0], tl = useRef<gsap.core.Timeline | null>(null), on = useRef(false)
  const r = useJanela<HTMLHeadingElement>(cap, de, ate, (v) => { on.current = v; const t = tl.current; if (!t) return; if (vivo.calmo) t.progress(v ? 1 : 0); else if (v) t.timeScale(1).play(); else t.timeScale(1.9).reverse() })
  useEffect(() => {
    const el = r.current!; let s: SplitText | null = null, morto = false
    document.fonts.ready.then(() => { if (morto) return; s = SplitText.create(el, { type: 'words,chars,lines', mask: estilo === 'impacto' ? 'words' : estilo === 'monumento' ? 'lines' : undefined, linesClass: 'linha', wordsClass: 'palavra', autoSplit: true, aria: 'auto', onSplit: (sp) => { const p = tl.current?.progress() ?? 0; tl.current?.kill(); const t = GESTOS[estilo](sp, el).paused(true) as unknown as gsap.core.Timeline; tl.current = t; t.progress(on.current ? Math.max(p, vivo.calmo ? 1 : p) : 0); if (on.current) t.play(); el.dataset.feito = '1' } }) })
    return () => { morto = true; tl.current?.kill(); tl.current = null; s?.revert() }
  }, [estilo, children])
  return <C ref={r} className={`titulo t-${estilo} ${className}`}>{children}</C>
}
