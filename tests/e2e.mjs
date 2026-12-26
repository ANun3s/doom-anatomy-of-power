// Interacções reais: node tests/e2e.mjs [mesa|bolso|calmo|estatico] — cada parte é independente
import { chromium } from 'playwright-core'; import fs from 'node:fs'
const parte = process.argv[2] ?? 'mesa', URL = process.env.URL ?? 'http://localhost:4300/', b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), er = []; let ok = 0, mau = 0
const certo = (n, v, x = '') => { v ? ok++ : mau++; console.log(v ? '  ok ' : 'FALHA', n, v ? '' : x) }
const bolso = parte === 'bolso', ctx = await b.newContext({ viewport: bolso ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: bolso, hasTouch: bolso, reducedMotion: parte === 'calmo' ? 'reduce' : 'no-preference' }), p = await ctx.newPage()
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && er.push(m.text().slice(0, 300))); p.on('pageerror', (e) => er.push(e.message)); fs.mkdirSync('.provas/ui', { recursive: true })
const foto = (n) => p.screenshot({ path: `.provas/ui/${parte}-${n}.png` }), ev = (f, a) => p.evaluate(f, a), S = () => ev(() => window.doom.lenis.scroll), cap = () => ev(() => window.doom.atual)
const ir = async (i, u = .3) => { await ev(([i, u]) => { const d = window.doom, t = d.prelo.trechos[i]; d.lenis.scrollTo((t.corpo0 + u * (t.corpo1 - t.corpo0)) * innerHeight, { immediate: true, force: true }) }, [i, u]); await p.waitForFunction((i) => window.doom.prelo.cenas[i].pronta, i); await p.waitForTimeout(700) }
await p.goto(URL + (parte === 'estatico' ? '?estatico' : ''))
if (parte === 'estatico') { await p.waitForSelector('.impressa'); certo('sem WebGL, os 12 capítulos continuam legíveis', (await p.locator('.impressa section').count()) === 12); certo('os 12 documentos continuam lá', (await p.locator('.impressa-docs article').count()) === 12); await foto('topo') }
else {
  await p.waitForFunction(() => window.doom?.prelo.abertura >= 1, null, { timeout: 20000 }); await p.waitForTimeout(500); await foto('capa'); certo('capa aberta', (await cap()) === 0)
  if (parte === 'calmo') { for (const i of [2, 5, 8, 11]) { await ir(i, .9); certo('capítulo ' + i + ' com movimento reduzido', (await cap()) === i) } await foto('fim'); await ir(2, .9); certo('título visível', await p.locator('.p-mem-t').isVisible()) }
  else {
    // sumário
    await p.locator('.abrir').click(); await p.waitForTimeout(3300); certo('"Abrir a edição" leva à Latvéria', (await cap()) === 1, await cap())
    await ir(5, .4); const s0 = await S(); await p.getByRole('button', { name: 'Sumário' }).click(); await p.waitForTimeout(800); await foto('sumario'); certo('sumário aberto com foco no capítulo actual', await ev(() => document.activeElement?.textContent.includes('A máscara'))); await p.mouse.wheel(0, 600); await p.waitForTimeout(200)
    await p.keyboard.press('Escape'); await p.waitForTimeout(600); certo('fechar o sumário devolve o ponto exacto', Math.abs((await S()) - s0) < 2, `${s0} → ${await S()}`)
    await p.getByRole('button', { name: 'Sumário' }).click(); await p.waitForTimeout(600); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); await foto('salto'); await p.waitForTimeout(1900); certo('teclado: ir ao Multiverso pelo sumário', (await cap()) === 9, await cap())
    // divisória
    await ir(6, .2); if (!bolso) { await p.mouse.move(400, 500); await p.waitForTimeout(700); certo('divisória segue o cursor', (await ev(() => +document.querySelector('.divisoria').getAttribute('aria-valuenow'))) < -30); await foto('divisoria') }
    await p.locator('.divisoria').focus(); await p.keyboard.press('End'); await p.waitForTimeout(600); certo('divisória por teclado', (await p.locator('.divisoria').getAttribute('aria-valuenow')) === '100')
    if (bolso) { const c = await p.context().newCDPSession(p), bx = await p.locator('.divisoria').boundingBox(), y = bx.y + 32; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bx.x + 32, y }] }); for (let i = 1; i <= 8; i++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: bx.x + 32 - i * 30, y }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(400); certo('divisória por toque', +(await p.locator('.divisoria').getAttribute('aria-valuenow')) < 40, await p.locator('.divisoria').getAttribute('aria-valuenow')) }
    // arquivo
    await ir(8, .6); const f = p.locator('.folha'); certo('12 documentos na mesa', (await f.count()) === 12); await foto('arquivo')
    if (!bolso) { const a = await f.nth(3).boundingBox(); await p.mouse.move(a.x + 60, a.y + 60); await p.mouse.down(); for (let i = 1; i < 9; i++) await p.mouse.move(a.x + 60 - i * 14, a.y + 60 + i * 9); await p.mouse.up(); await p.waitForTimeout(700); const d = await f.nth(3).boundingBox(); certo('arrastar move a folha sem a abrir', d.x < a.x - 60 && (await p.locator('.leitura').count()) === 0, `${a.x} → ${d.x}`) }
    const s1 = await S(); await f.nth(1).click(); await p.waitForTimeout(280); await foto('doc-meio'); await p.waitForTimeout(700); await foto('doc'); certo('documento aberto com ficha', await p.locator('.leitura').isVisible()); const cx = await f.nth(1).boundingBox(), L = await p.locator('.leitura').boundingBox(); certo('folha e ficha não se tapam', bolso ? cx.y + cx.height <= L.y + 2 : cx.x + cx.width <= L.x + 2, JSON.stringify([cx, L])); certo('folha inteira no ecrã', cx.y >= 0 && cx.x >= 0, JSON.stringify(cx))
    await p.getByRole('button', { name: 'Ampliar' }).click(); await p.waitForTimeout(450); await foto('doc-zoom'); await p.getByRole('button', { name: 'Próxima folha' }).click(); await p.waitForTimeout(800); certo('próxima folha', (await p.locator('.leitura h3').textContent()) === 'Manopla direita', await p.locator('.leitura h3').textContent())
    await p.keyboard.press('Escape'); await p.waitForTimeout(700); certo('Escape fecha e devolve a leitura', (await p.locator('.leitura').count()) === 0 && Math.abs((await S()) - s1) < 2)
    await p.getByRole('button', { name: 'Magia', exact: true }).click(); await p.waitForTimeout(350); certo('categoria escurece as outras', (await p.locator('.folha[data-apagada="1"]').count()) === 10); await foto('categoria')
    await f.nth(11).focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(900); certo('documento secreto por teclado', (await p.locator('.leitura h3').textContent()) === 'O que ele vê'); await foto('segredo'); await p.keyboard.press('Escape'); await p.waitForTimeout(500)
    // fim
    await ir(11, .8); await p.waitForTimeout(900); await foto('fim'); await p.getByRole('button', { name: 'Créditos' }).click(); await p.waitForTimeout(200); certo('créditos', await p.getByText('Personagem criado por Stan Lee').isVisible()); await foto('creditos'); await p.getByRole('button', { name: 'Página censurada' }).click(); certo('página censurada', await p.getByText('Arte: a sombra dele').isVisible())
    await p.getByRole('button', { name: 'Ler novamente' }).click(); await p.waitForTimeout(700); await foto('recomecar'); await p.waitForTimeout(1900); certo('ler novamente volta à capa', (await cap()) === 0 && (await S()) < 3)
    // vai-e-vem rápido + redimensionar
    for (let i = 0; i < 24; i++) await ev((i) => { const d = window.doom; d.lenis.scrollTo((i % 2 ? .95 - i * .03 : i * .03) * d.prelo.total * innerHeight, { immediate: true, force: true }) }, i).then(() => p.waitForTimeout(60)); certo('vai-e-vem rápido sem erros', er.length === 0, er[0])
    await ir(7, .5); await p.setViewportSize(bolso ? { width: 844, height: 390 } : { width: 1024, height: 768 }); await p.waitForTimeout(900); certo('redimensionar mantém o capítulo', (await cap()) === 7, await cap()); await foto('redimensionado')
    certo('sem barra horizontal', await ev(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }
}
certo('consola limpa', er.length === 0, er.join('\n').slice(0, 900)); console.log(`${parte}: ${ok} certos, ${mau} falhas`); await b.close(); process.exit(mau ? 1 : 0)
