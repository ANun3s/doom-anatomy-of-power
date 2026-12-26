import * as T from 'three'
import { Quadro, type OpQuadro } from './quadro'
import type { Prelo } from './prelo'
import type { Passagem } from './roteiro'
export abstract class Cena {
  cena = new T.Scene(); quadros: Quadro[] = []; vista = { x: 0, y: 0, z: 0, rz: 0 }; papel: [number, number, number] = [.929, .910, .851]; fuga = { x: 0, y: 0 }; W = 1; H = 1; ret = false; ativa = false
  protected q(op: OpQuadro) { const q = new Quadro(op); this.quadros.push(q); this.cena.add(q); return q }
  carregar() { if (!this.ativa) { this.ativa = true; for (const q of this.quadros) q.carregar(); this.extras?.(true) } }
  descarregar() { if (this.ativa) { this.ativa = false; for (const q of this.quadros) q.descarregar(); this.extras?.(false) } }
  extras?(liga: boolean): void
  get pronta() { return this.quadros.every((q) => q.pronto) }
  montar(W: number, H: number, ret: boolean) { this.W = W; this.H = H; this.ret = ret; this.compor() }
  abstract compor(): void
  abstract mover(u: number): void
  preparar(u: number) { this.mover(u); for (const q of this.quadros) if (q.visible) q.atualizar() }
  antes?(p: Prelo): void
  ganchos(b: Cena, t: Passagem): { foco: [number, number]; arco: [number, number]; alvo: [number, number, number, number] } { const r = (b as unknown as { r?: { x: number; y: number; w: number; h: number } }).r; if (t === "colapso" && r) return { foco: [0, 0], arco: [1, 1], alvo: [r.x, r.y, r.w, r.h] }; return { foco: [0, 0], arco: [40, 90], alvo: [0, 0, this.W, this.H] } }
}
