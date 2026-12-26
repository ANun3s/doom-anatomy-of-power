// ligação lenta: os modelos demoram ATRASO ms; fotografa antes, durante a arte de reserva e depois de chegarem
import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), er = [], A = +(process.env.ATRASO ?? 12000)
await Promise.all([11, 7, 1].map(async (i) => { const x = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p = await x.newPage(); p.on('pageerror', (e) => er.push(e.message)); p.on('console', (m) => m.type() === 'error' && er.push(m.text()))
  await p.route('**/models/**', async (r) => { await new Promise((k) => setTimeout(k, A)); await r.continue().catch(() => {}) }); await p.goto(process.env.URL ?? 'http://localhost:4300/'); await p.waitForFunction(() => window.doom?.prelo.abertura >= 1, null, { timeout: 20000 })
  await p.evaluate((i) => { window.doom.irPara(i) }, i); let ant = 0; for (const [n, t] of [['a', 7500], ['b', 10500], ['c', 17500]]) { await p.waitForTimeout(t - ant); ant = t; await p.screenshot({ path: `.provas/len${i}${n}.png` }) } }))
console.log(er.length ? er : 'sem erros'); await b.close()
