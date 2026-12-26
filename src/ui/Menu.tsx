import { useEffect, useRef, useState } from 'react'
import { CAPITULOS } from '../motor/roteiro'
import { base } from '../motor/chapas'
export const previa = (i: number) => `${base}references/previa-${CAPITULOS[i].num}.webp`
// Sumário da HQ: a folha entra por cima da página; a numeração vem primeiro.
export function Menu({ aberto, cap, fechar, ir }: { aberto: boolean; cap: number; fechar: () => void; ir: (i: number) => void }) {
  const r = useRef<HTMLDivElement>(null), [foco, setFoco] = useState(cap), [viu, setViu] = useState(false), volta = useRef<HTMLElement | null>(null)
  useEffect(() => { if (!aberto) return; setViu(true); setFoco(cap); volta.current = document.activeElement as HTMLElement; const el = r.current!; requestAnimationFrame(() => el.querySelectorAll<HTMLElement>('ol button')[cap]?.focus({ preventScroll: true }))
    const k = (e: KeyboardEvent) => { const bs = [...el.querySelectorAll<HTMLElement>('ol button')], i = bs.indexOf(document.activeElement as HTMLElement); if (e.key === 'Escape') { e.preventDefault(); fechar() } else if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % 12].focus() } else if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i + 11) % 12].focus() } }
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); volta.current?.focus({ preventScroll: true }) } }, [aberto]) // eslint-disable-line
  return <div id="sumario" ref={r} className="sumario" data-aberto={aberto ? '1' : '0'} role="dialog" aria-modal="true" aria-label="Sumário da edição" inert={!aberto || undefined}>
    <div className="sumario-folha"><h2>Sumário</h2><ol>{CAPITULOS.map((c, i) => <li key={c.id} style={{ '--i': i } as React.CSSProperties}><button data-foco={foco === i ? '1' : '0'} aria-current={cap === i ? 'page' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setFoco(i)} onFocus={() => setFoco(i)} onClick={() => ir(i)}><span className="num">{i + 1}</span><span className="nome">{c.nome}</span><svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M2 7C40 3 70 9 118 6S210 3 298 8" /></svg></button></li>)}</ol>
      <div className="previas" aria-hidden="true">{viu && CAPITULOS.map((c, i) => <img key={c.id} src={previa(i)} alt="" data-on={foco === i ? '1' : '0'} loading="lazy" />)}</div></div></div>
}
