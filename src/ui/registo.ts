import { useEffect, useRef } from 'react'
// Liga elementos do DOM ao tempo de cada capítulo. O diretor chama `marcar` a cada quadro.
interface Item { el: HTMLElement; cap: number; de: number; ate: number; on: boolean; fn?: (on: boolean) => void }
const itens = new Set<Item>(); const quadros = new Set<{ cap: number; de: number; ate: number; fn: (u: number, dentro: boolean) => void; dentro: boolean }>()
export function marcar(u: ArrayLike<number>) {
  for (const i of itens) { const v = u[i.cap], on = v >= i.de && v <= i.ate; if (on !== i.on) { i.on = on; i.el.dataset.on = on ? '1' : '0'; i.fn?.(on) } }
  // primeiro as saídas, depois quem está em cena: um salto directo nunca deixa desenhos esquecidos
  for (const q of quadros) { const v = u[q.cap], d = v >= q.de && v <= q.ate; if (!d && q.dentro) { q.dentro = false; q.fn(v, false) } }
  for (const q of quadros) { const v = u[q.cap]; if (v >= q.de && v <= q.ate) { q.dentro = true; q.fn(v, true) } }
}
export function useJanela<T extends HTMLElement>(cap: number, de: number, ate: number, fn?: (on: boolean) => void) {
  const r = useRef<T>(null), f = useRef(fn); f.current = fn
  useEffect(() => { const el = r.current; if (!el) return; const i: Item = { el, cap, de, ate, on: false, fn: (o) => f.current?.(o) }; el.dataset.on = '0'; itens.add(i); return () => { itens.delete(i) } }, [cap, de, ate])
  return r
}
export function useTempo(cap: number, de: number, ate: number, fn: (u: number, dentro: boolean) => void) { const f = useRef(fn); f.current = fn; useEffect(() => { const q = { cap, de, ate, fn: (u: number, d: boolean) => f.current(u, d), dentro: false }; quadros.add(q); return () => { quadros.delete(q) } }, [cap, de, ate]) }
