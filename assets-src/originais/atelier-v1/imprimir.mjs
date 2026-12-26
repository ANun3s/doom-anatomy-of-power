// node atelier/imprimir.mjs [filtro] [--rascunho]  → public/<pasta>/<nome>.avif (chapas) e, em rascunho, provas em .provas/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
import { chromium } from 'playwright-core'; import sharp from 'sharp'
const raiz = path.resolve(import.meta.dirname, '..'), args = process.argv.slice(2), rasc = args.includes('--rascunho'), filtro = args.filter((a) => !a.startsWith('--'))
const T = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css', '.svg': 'image/svg+xml' }
const srv = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r) }).listen(0)
const porta = srv.address().port
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const p = await b.newPage(); p.on('console', (m) => m.type() === 'error' && console.log('!', m.text().slice(0, 900))); p.on('pageerror', (e) => console.log('!!', e.message))
await p.goto(`http://localhost:${porta}/atelier/index.html`); await p.waitForFunction('window.pronto', null, { timeout: 20000 })
const nomes = (await p.evaluate('nomes')).filter((n) => !filtro.length || filtro.some((f) => n === f || (f.endsWith('*') && n.startsWith(f.slice(0, -1)))))
fs.mkdirSync(path.join(raiz, '.provas'), { recursive: true })
const PAL = { k: [11, 12, 10], g: [37, 139, 69], p: [237, 232, 217] }
export function prova(d, W, H, fundo = null) { const o = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H * 4; i += 4) { const a = d[i + 3] / 255 || 1e-6, r = Math.min(1, d[i] / 255 / a), g = Math.min(1, d[i + 1] / 255 / a), h = Math.min(1, d[i + 2] / 255 / a), k = Math.max(r, h); for (let c = 0; c < 3; c++) { let v = PAL.p[c] * (1 - g) + PAL.g[c] * g; v = v * (1 - k) + PAL.k[c] * k; o[i + c] = fundo ? v * a + fundo[c] * (1 - a) : v } o[i + 3] = fundo ? 255 : Math.round(a * 255) } return sharp(o, { raw: { width: W, height: H, channels: 4 } }) }
const fm = path.join(raiz, 'src', 'data', 'chapas.json'); fs.mkdirSync(path.dirname(fm), { recursive: true }); const chapas = fs.existsSync(fm) ? JSON.parse(fs.readFileSync(fm, 'utf8')) : {}
for (const n of nomes) {
  const t = Date.now(), r = await p.evaluate(([n, e]) => imprimir(n, e), [n, rasc ? .5 : 1]), d = Buffer.from(r.d, 'base64')
  await prova(d, r.W, r.H, [205, 196, 170]).png().toFile(path.join(raiz, '.provas', n + '.png'))
  if (!rasc) { const dir = path.join(raiz, 'public', r.pasta ?? 'artwork'); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, n + '.avif'); await sharp(d, { raw: { width: r.W, height: r.H, channels: 4 } }).avif({ quality: 62, effort: 3, chromaSubsampling: '4:4:4' }).toFile(f); chapas[n] = { u: `${r.pasta ?? 'artwork'}/${n}`, w: r.W, h: r.H, ...(r.pontos ? { p: r.pontos } : {}) }; await prova(d, r.W, r.H).resize({ width: Math.min(1100, r.W) }).webp({ quality: 80, alphaQuality: 80, effort: 4 }).toFile(f.replace('.avif', '.webp')); console.log(n, r.W + '×' + r.H, (fs.statSync(f).size / 1024 | 0) + 'KB', Date.now() - t + 'ms') } else console.log(n, Date.now() - t + 'ms')
}
if (!rasc) fs.writeFileSync(fm, JSON.stringify(chapas, null, 1))
await b.close(); srv.close()
