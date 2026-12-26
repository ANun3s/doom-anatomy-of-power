import { useEffect, useRef, useState } from 'react'
import type { Diretor } from '../motor/diretor'
import { CAPITULOS, N } from '../motor/roteiro'
import { previa } from './Menu'
// A lombada: numeração de página e tinta que enche com a leitura.
export function Lombada({ dir, cap, aberta }: { dir: Diretor; cap: number; aberta: boolean }) {
  const f = useRef<HTMLElement>(null), [h, setH] = useState<number | null>(null), tr = dir.prelo.trechos, tot = dir.prelo.total
  useEffect(() => dir.aoRolar((s, t) => { f.current?.style.setProperty('--lido', (s / t).toFixed(4)) }), [dir])
  return <nav ref={f} className="lombada" aria-label="Progresso da leitura" data-aberta={aberta ? '1' : '0'} onPointerLeave={() => setH(null)}><p aria-live="polite"><span className="so-leitor">Página </span>Pg. {String(cap + 1).padStart(2, '0')} / {N}</p><div className="fio"><i />{CAPITULOS.map((c, i) => <button key={c.id} style={{ '--t': (tr[i].corpo0 / tot).toFixed(4) } as React.CSSProperties} aria-label={`Ir para ${c.nome}`} aria-current={cap === i ? 'page' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setH(i)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && setH(i)} onBlur={() => setH(null)} onClick={() => void dir.irPara(i)} />)}</div>{h !== null && <figure style={{ '--t': (tr[h].corpo0 / tot).toFixed(4) } as React.CSSProperties}><img src={previa(h)} alt="" /><figcaption>{CAPITULOS[h].nome}</figcaption></figure>}</nav>
}
