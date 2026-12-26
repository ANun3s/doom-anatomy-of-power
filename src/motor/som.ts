import type { Passagem } from './roteiro'
// Som original, sintetizado no navegador. Começa desligado; a escolha fica guardada.
let ctx: AudioContext | null = null, saida: GainNode | null = null, ambiente: { g: GainNode; f: BiquadFilterNode; parar: () => void } | null = null, ligado = false, ultimo = 0
const CH = 'doom-som'
export const somLigado = () => ligado
export const somGuardado = () => { try { return localStorage.getItem(CH) === '1' } catch { return false } }
const ruido = (s: number) => { const c = ctx!, b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; return n }
function sopro(dur: number, f0: number, f1: number, vol: number, q = .8, atraso = 0, tipo: BiquadFilterType = 'bandpass', ataque = .02) { const c = ctx!, t = c.currentTime + atraso, n = ruido(dur + .1), f = c.createBiquadFilter(), g = c.createGain(); f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0008, t + dur); n.connect(f).connect(g).connect(saida!); n.start(t); n.stop(t + dur + .1) }
function tom(f: number, dur: number, vol: number, atraso = 0, tipo: OscillatorType = 'sine', f1 = f) { const c = ctx!, t = c.currentTime + atraso, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(saida!); o.start(t); o.stop(t + dur + .05) }
export const efeitos = {
  papel: () => { sopro(.42, 900, 3600, .20, .7); sopro(.22, 5200, 2100, .10, 1.2, .24) },
  folha: () => sopro(.16, 2600, 4200, .10, 1),
  carimbo: () => { tom(120, .16, .5, 0, 'sine', 46); sopro(.07, 700, 300, .3, .6) },
  metal: () => { for (const [f, v] of [[412, .10], [977, .07], [1533, .05], [2310, .03]]) tom(f, 1.3, v, 0, 'triangle', f * .996); sopro(.05, 3200, 1200, .22) },
  trovao: () => { sopro(2.6, 190, 48, .7, .5, 0, 'lowpass', .12); sopro(1.2, 420, 80, .28, .4, .1, 'lowpass') },
  eletrico: () => { for (let i = 0; i < 5; i++) sopro(.05 + Math.random() * .06, 3200 + Math.random() * 3000, 1800, .13, 3, i * .07 + Math.random() * .04); tom(98, .5, .06, 0, 'sawtooth') },
  tinta: () => { sopro(.9, 300, 120, .26, .8, 0, 'lowpass', .2); tom(82, .6, .16, .05, 'sine', 44) },
}
const POR: Partial<Record<Passagem, () => void>> = { virada: efeitos.papel, janela: efeitos.trovao, linha: efeitos.folha, corte: efeitos.eletrico, tinta: efeitos.tinta, rasgo: efeitos.papel, hachura: efeitos.metal, mesa: efeitos.folha, profundidade: efeitos.papel, reticula: efeitos.tinta, colapso: efeitos.papel }
export function tocar(p: Passagem | keyof typeof efeitos) { if (!ligado || !ctx) return; const t = performance.now(); if (t - ultimo < 420) return; ultimo = t; ((efeitos as Record<string, () => void>)[p] !== undefined && !(p in POR) ? (efeitos as Record<string, () => void>)[p] : POR[p as Passagem] ?? (efeitos as Record<string, () => void>)[p])?.() }
export async function ligarSom(v: boolean) {
  ligado = v; try { localStorage.setItem(CH, v ? '1' : '0') } catch { /* sem armazenamento */ }
  if (v) { ctx ??= new AudioContext(); if (!saida) { saida = ctx.createGain(); saida.gain.value = .55; saida.connect(ctx.destination) } await ctx.resume(); if (!ambiente) { const n = ruido(6), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); n.loop = true; f.type = 'lowpass'; f.frequency.value = 260; l.frequency.value = .09; lg.gain.value = 90; l.connect(lg).connect(f.frequency); g.gain.value = 0; n.connect(f).connect(g).connect(saida); n.start(); l.start(); g.gain.linearRampToValueAtTime(.10, ctx.currentTime + 2); ambiente = { g, f, parar: () => { n.stop(); l.stop() } } } efeitos.folha() }
  else { ambiente?.parar(); ambiente = null; await ctx?.suspend() }
}
// vento nas montanhas, sala fechada no arquivo
export function ambientar(cap: number) { if (!ambiente || !ctx) return; ambiente.f.frequency.setTargetAtTime([200, 420, 340, 150, 120, 160, 180, 170, 110, 260, 90, 200][cap], ctx.currentTime, .8); ambiente.g.gain.setTargetAtTime([.05, .16, .12, .08, .10, .05, .07, .08, .035, .10, .09, .04][cap], ctx.currentTime, .8) }
