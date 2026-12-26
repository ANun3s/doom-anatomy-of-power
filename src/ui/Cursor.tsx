import { useEffect, useRef } from 'react'
import gsap from 'gsap'
// Etiqueta de tinta que acompanha o cursor nativo (nunca o esconde) quando há algo a fazer.
export function Cursor() {
  const r = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return; const el = r.current!, x = gsap.quickTo(el, 'x', { duration: .18, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: .18, ease: 'power3' }); let on = false
    const m = (e: PointerEvent) => { const t = (e.target as Element | null)?.closest?.('[data-cursor]') as HTMLElement | null, s = t?.dataset.cursor ?? ''; if (s && !on) gsap.set(el, { x: e.clientX, y: e.clientY }); on = !!s; x(e.clientX); y(e.clientY); if (s) el.firstElementChild!.textContent = s; el.dataset.on = on ? '1' : '0' }
    const x0 = () => { on = false; el.dataset.on = '0' }; addEventListener('pointermove', m, { passive: true }); addEventListener('pointerdown', x0); addEventListener('wheel', x0, { passive: true }); return () => { removeEventListener('pointermove', m); removeEventListener('pointerdown', x0); removeEventListener('wheel', x0) } }, [])
  return <div ref={r} className="cursor" aria-hidden="true" data-on="0"><span /></div>
}
