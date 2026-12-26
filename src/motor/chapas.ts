import * as T from 'three'
import dados from '../data/chapas.json'
export type Nome = keyof typeof dados
export interface Chapa { nome: string; tex: T.Texture; asp: number; pronta: boolean; pontos: Record<string, [number, number]> }
export const vazia = new T.DataTexture(new Uint8Array(4), 1, 1); vazia.needsUpdate = true
const banco = new Map<string, Chapa & { usos: number }>()
const fila: { c: Chapa; t: T.Texture }[] = []
export const base = import.meta.env.BASE_URL
export const url = (n: Nome, ext = 'avif') => `${base}${dados[n].u}.${ext}`
let limite = 4096
export const limitar = (px: number) => { limite = px }
const info = (n: string) => (dados as unknown as Record<string, { u: string; w: number; h: number; p?: Record<string, [number, number]> }>)[n]
async function carregar(c: Chapa) {
  const d = info(c.nome), esc = Math.min(1, limite / Math.max(d.w, d.h))
  for (let k = 0; k < 3; k++) try {
    const r = await fetch(`${base}${d.u}.avif`); if (!r.ok) throw new Error(String(r.status))
    const op: ImageBitmapOptions = { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' }
    if (esc < 1) { op.resizeWidth = Math.round(d.w * esc); op.resizeHeight = Math.round(d.h * esc); op.resizeQuality = 'high' }
    const b = await createImageBitmap(await r.blob(), op); const t = new T.Texture(b as unknown as HTMLImageElement)
    t.flipY = false; t.premultiplyAlpha = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 2; t.needsUpdate = true
    fila.push({ c, t }); return
  } catch (e) { if (k === 2) console.warn('chapa em falta:', c.nome, e); await new Promise((r) => setTimeout(r, 500 * (k + 1))) }
}
export function pedir(nome: string): Chapa {
  let c = banco.get(nome); if (!c) { const d = info(nome); c = { nome, tex: vazia, asp: d.w / d.h, pronta: false, pontos: d.p ?? {}, usos: 0 }; banco.set(nome, c) }
  if (!c.usos++) void carregar(c)
  return c
}
export function largar(nome: string) { const c = banco.get(nome); if (c && !--c.usos) { if (c.tex !== vazia) { (c.tex.image as ImageBitmap)?.close?.(); c.tex.dispose() } c.tex = vazia; c.pronta = false; banco.delete(nome) } }
// Uma chapa por quadro vai para a placa gráfica: evita engasgos.
export function entregar(r: T.WebGLRenderer) { const f = fila.shift(); if (!f) return false; if (banco.get(f.c.nome) !== f.c) { f.t.dispose(); return true } r.initTexture(f.t); f.c.tex = f.t; f.c.pronta = true; return true }
// Texto composto em tempo real como chapa (títulos que passam por trás do cenário)
export function letreiro(linhas: string[], op: { fonte: string; px: number; entre?: number; cor?: string; al?: CanvasTextAlign; esp?: string; contorno?: number; corContorno?: string }): Chapa {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, m = op.px * .18; g.font = op.fonte.replace('$', op.px + 'px'); g.letterSpacing = op.esp ?? '0px'
  const w = Math.max(...linhas.map((l) => g.measureText(l).width)), e = op.px * (op.entre ?? .86); c.width = Math.ceil(w + m * 2); c.height = Math.ceil(e * (linhas.length - 1) + op.px * 1.24)
  g.font = op.fonte.replace('$', op.px + 'px'); g.letterSpacing = op.esp ?? '0px'; g.textAlign = op.al ?? 'left'; g.fillStyle = op.cor ?? '#f00'; const x = op.al === 'center' ? c.width / 2 : m
  linhas.forEach((l, i) => { const y = op.px * .94 + i * e; g.fillText(l, x, y); if (op.contorno) { g.strokeStyle = op.corContorno ?? '#000'; g.lineWidth = op.contorno; g.lineJoin = 'round'; g.globalCompositeOperation = 'destination-over'; g.strokeText(l, x, y); g.globalCompositeOperation = 'source-over' } })
  // pequenas falhas de impressão
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#000'; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { g.beginPath(); g.ellipse(r() * c.width, r() * c.height, r() * op.px * .008 + .5, r() * op.px * .004 + .5, r() * 3, 0, 7); g.fill() }
  const t = new T.CanvasTexture(c); t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.premultiplyAlpha = true; t.anisotropy = 2
  return { nome: linhas.join(' '), tex: t, asp: c.width / c.height, pronta: true, pontos: {} }
}
export const pendentes = () => fila.length
