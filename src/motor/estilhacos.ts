// Fratura procedural: Voronoi por corte de semiplanos. Pura e determinística.
export type P2 = [number, number]
const semente = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
export function cortar(pol: P2[], a: P2, b: P2): P2[] { // conserva o lado mais próximo de a
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], f = (p: P2) => (p[0] - mx) * nx + (p[1] - my) * ny, o: P2[] = []
  for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length], fp = f(p), fq = f(q); if (fp <= 0) o.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } }
  return o
}
export function estilhacar(asp: number, n = 20, sem = 5): { pol: P2[]; c: P2 }[] {
  const r = semente(sem * 7919), W = asp / 2, H = .5, pts: P2[] = []
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * .5, d = Math.sqrt((i + .6) / n) * (.94 + r() * .12); pts.push([Math.cos(a) * d * W * 1.05 + (r() - .5) * .06, Math.sin(a) * d * H * 1.05 + (r() - .5) * .06]) }
  return pts.map((p, i) => { let pol: P2[] = [[-W, -H], [W, -H], [W, H], [-W, H]]; pts.forEach((q, j) => { if (j !== i) pol = cortar(pol, p, q) }); const c = pol.reduce<P2>((s, q) => [s[0] + q[0] / pol.length, s[1] + q[1] / pol.length], [0, 0]); return { pol, c } }).filter((k) => k.pol.length > 2)
}
