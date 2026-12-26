// custo por quadro de cada cena 3D: geometria e tinta em separado (leitura de 1 píxel força o fim do trabalho)
import { chromium } from 'playwright-core'; import { createServer } from 'vite'
const v = await createServer({ server: { port: 4313, hmr: false, watch: null }, logLevel: 'error' }); await v.listen(); const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const V = { latveria: [[0, 13, 58], [0, 9.5, 0], 36], salao: [[0, 2.6, 20], [0, 3.6, -5], 48], laboratorio: [[0, 3.4, 13], [0, 3.7, 0], 36], mascara: [[0, .1, 9], [0, 0, 0], 17] }
for (const n of (process.argv[2] ?? 'medium').split(',')) for (const [c, [p0, a, f]] of Object.entries(V)) { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto('http://localhost:4313/atelier/inspecao.html'); await p.waitForFunction(() => window.pronto, null, { timeout: 20000 }); const i = await p.evaluate(([c, n]) => window.abrir(c, n), [c, n])
  const r = await p.evaluate(([p0, a, f]) => window.custo(1440, 900, p0, a, f), [p0, a, f]); console.log(n, c, Math.round(i.tri / 1000) + 'k', JSON.stringify(r)); await p.close() }
await b.close(); await v.close(); process.exit(0)
