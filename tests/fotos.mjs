// node tests/fotos.mjs saida.jpg W H [cap:u ...] — fotografa momentos exactos da régua
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs'
const [, , out, W, H, ...ms] = process.argv, col = +(process.env.COL ?? 3), w = +(process.env.LG ?? 620), ret = +W < +H
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--hide-scrollbars'] })
const p = await b.newPage({ viewport: { width: +W, height: +H }, hasTouch: ret, isMobile: ret, deviceScaleFactor: 1, reducedMotion: process.env.CALMO ? 'reduce' : 'no-preference' }), er = new Set()
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && er.add(m.text().slice(0, 1500))); p.on('pageerror', (e) => er.add('!! ' + e.message))
await p.goto(process.env.URL ?? 'http://localhost:4300/', { waitUntil: 'load' }); await p.waitForFunction(() => window.doom?.capa.abre >= 1 && window.doom.prelo.abertura >= 1, null, { timeout: 14000 }).catch(() => er.add('capa não abriu'))
if (!(await p.evaluate(() => !!window.doom))) { console.log([...er].join("\n")); await b.close(); process.exit(1) }
const fs_ = []; fs.mkdirSync('.provas/q', { recursive: true })
for (const m of ms) {
  const [c, u] = m.split(':').map(Number)
  await p.evaluate(([c, u]) => { const d = window.doom, t = d.prelo.trechos[c], s = u < 0 ? t.ini + (u + 1) * (t.corpo0 - t.ini) : u <= 1 ? t.corpo0 + u * (t.corpo1 - t.corpo0) : t.corpo1 + (u - 1) * (t.fim - t.corpo1); d.lenis.scrollTo(s * innerHeight, { immediate: true, force: true }) }, [c, u])
  await p.waitForFunction(() => { const d = window.doom, a = d.atual; return [a, a + 1].every((i) => !d.prelo.cenas[i] || d.prelo.cenas[i].pronta) }, null, { timeout: 15000 }).catch(() => er.add('chapas em falta ' + m)); await p.waitForTimeout(+(process.env.ESP ?? 1500))
  const f = `.provas/q/${m.replace(':', '_')}_${W}.png`; await p.screenshot({ path: f }); fs_.push(f)
}
console.log([...er].join('\n---\n').slice(0, 5000) || 'sem erros'); await b.close()
const h = Math.round(w * H / W), L = []; for (let i = 0; i < fs_.length; i++) L.push({ input: await sharp(fs_[i]).resize(w, h).toBuffer(), left: (i % col) * (w + 6), top: Math.floor(i / col) * (h + 6) })
await sharp({ create: { width: Math.min(col, fs_.length) * (w + 6), height: Math.ceil(fs_.length / col) * (h + 6), channels: 3, background: '#d0f' } }).composite(L).jpeg({ quality: 84 }).toFile(out)
