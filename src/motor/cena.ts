import * as T from 'three'
import { Quadro, type OpQuadro } from './quadro'
import type { Prelo } from './prelo'
import type { Passagem } from './roteiro'
import type { Palco } from '../three/palco'
export abstract class Cena {
  cena = new T.Scene(); quadros: Quadro[] = []; vista = { x: 0, y: 0, z: 0, rz: 0 }; papel: [number, number, number] = [.929, .910, .851]; fuga = { x: 0, y: 0 }; palcos: Palco[] = []; reservas: Quadro[] = []; W = 1; H = 1; ret = false; ativa = false
  protected q(op: OpQuadro) { const q = new Quadro(op); this.quadros.push(q); this.cena.add(q); return q }
  carregar() { if (!this.ativa) { this.ativa = true; for (const q of this.quadros) if (!this.reservas.includes(q)) q.carregar(); for (const p of this.palcos) p.carregar(); this.extras?.(true) } }
  descarregar() { if (this.ativa) { this.ativa = false; for (const q of this.quadros) q.descarregar(); for (const p of this.palcos) p.descarregar(); this.extras?.(false) } }
  extras?(liga: boolean): void
  // se um modelo falhar, ou demorar mais de 3 s com o capítulo à vista, entram as chapas da primeira edição até ele chegar
  private desde = 0
  get falhou() { return this.palcos.some((p) => p.falhou || (!p.pronta && this.desde > 0 && performance.now() - this.desde > 3000)) }
  protected escolher(vivos: Quadro[]) { if (!this.desde) this.desde = performance.now(); const f = this.falhou; for (const q of this.reservas) { q.visible = f; if (f && this.ativa && !q.pronto) q.carregar() } for (const q of vivos) q.visible = !f; return !f }
  get pronta() { const f = this.falhou; return this.quadros.every((q) => q.pronto || (!f && this.reservas.includes(q))) && (f || this.palcos.every((p) => p.pronta)) }
  montar(W: number, H: number, ret: boolean) { this.W = W; this.H = H; this.ret = ret; this.compor() }
  abstract compor(): void
  abstract mover(u: number): void
  preparar(u: number) { this.mover(u); for (const q of this.quadros) if (q.visible) q.atualizar() }
  antes?(p: Prelo): void
  ganchos(b: Cena, t: Passagem): { foco: [number, number]; arco: [number, number]; alvo: [number, number, number, number] } { const r = (b as unknown as { r?: { x: number; y: number; w: number; h: number } }).r; if (t === "colapso" && r) return { foco: [0, 0], arco: [1, 1], alvo: [r.x, r.y, r.w, r.h] }; return { foco: [0, 0], arco: [40, 90], alvo: [0, 0, this.W, this.H] } }
}
