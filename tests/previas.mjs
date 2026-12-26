// miniaturas do sumário, da lombada e da versão impressa: fotografias do próprio site
import { chromium } from 'playwright-core'; import sharp from 'sharp'
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto('http://localhost:4300/'); await p.waitForFunction(() => window.doom?.prelo.abertura >= 1, null, { timeout: 20000 }); await p.addStyleTag({ content: '.barra,.lombada,.legenda,.chamadas,.categorias,.capa-texto,.capa-pe,.margem,.p-arq-t,.p-exp-t{display:none!important}' })
const U = [0, .72, .92, .62, .58, .3, .3, .7, .7, .6, .42, .6]
for (let i = 0; i < 12; i++) { const num = await p.evaluate(([i, u]) => { const d = window.doom, t = d.prelo.trechos[i]; d.lenis.scrollTo((t.corpo0 + u * (t.corpo1 - t.corpo0)) * innerHeight, { immediate: true, force: true }); return String(i).padStart(2, '0') }, [i, U[i]]); await p.waitForFunction((i) => window.doom.prelo.cenas[i].pronta, i); await p.waitForTimeout(900); await sharp(await p.screenshot()).resize(960).webp({ quality: 78 }).toFile(`public/references/previa-${num}.webp`) }
await p.goto('http://localhost:4300/'); await p.waitForTimeout(4500); await b.close()
