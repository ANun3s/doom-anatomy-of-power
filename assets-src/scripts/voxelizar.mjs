// Esculturas GLSL → volumes para o Blender (assets-src/baking/*.vox + .json)
import { chromium } from 'playwright-core'; import http from 'node:http'; import fs from 'node:fs'; import { createServer } from 'vite'
const v = await createServer({ server: { port: 4310 }, logLevel: 'error' }); await v.listen()
const srv = http.createServer((q, r) => { const [f, i] = q.url.split('?'), w = fs.createWriteStream('assets-src/baking' + f, { flags: i === '0' ? 'w' : 'a' }); q.pipe(w); w.on('finish', () => { r.setHeader('Access-Control-Allow-Origin', '*'); r.end() }) }).listen(4311)
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 900))); p.on('pageerror', (e) => console.log(e.message))
await p.goto('http://localhost:4310/assets-src/scripts/voxelizar.html'); await p.waitForFunction(() => window.pronto, null, { timeout: 20000 })
for (const n of process.argv.slice(2).length ? process.argv.slice(2) : ['mascara', 'manopla', 'sentado', 'busto', 'costas']) { const t = Date.now(), m = await p.evaluate((n) => window.fatiar(n, 4311), n); fs.writeFileSync(`assets-src/baking/${n}.json`, JSON.stringify(m)); console.log(n, m.N.join('×'), m.partes.length, 'peças', Date.now() - t, 'ms') }
await b.close(); srv.close(); await v.close(); process.exit(0)
