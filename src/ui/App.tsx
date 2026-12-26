import { useCallback, useEffect, useRef, useState } from 'react'
import { Diretor } from '../motor/diretor'
import { ambientar, efeitos, ligarSom, somGuardado, somLigado } from '../motor/som'
import { Capitulos } from './Capitulos'
import { Menu } from './Menu'
import { Lombada } from './Lombada'
import { Cursor } from './Cursor'
import { Estatica } from './Estatica'
const temWebgl = () => { try { const c = document.createElement('canvas').getContext('webgl2'); const ok = !!c; c?.getExtension('WEBGL_lose_context')?.loseContext(); return ok && !new URLSearchParams(location.search).has('estatico') } catch { return false } }
export function App() {
  const tela = useRef<HTMLCanvasElement>(null), [dir, setDir] = useState<Diretor | null>(null), [gl, setGl] = useState(temWebgl), [aberta, setAberta] = useState(false), [menu, setMenu] = useState(false), [cap, setCap] = useState(0), [som, setSom] = useState(false), [demora, setDemora] = useState(false)
  useEffect(() => {
    if (!gl) return; let d: Diretor | null = null, morto = false; const t = setTimeout(() => setDemora(true), 900)
    ;(async () => {
      await Promise.all([document.fonts.load('900 80px "Grenze Gotisch Variable"', 'Latvéria'), document.fonts.load('400 80px "League Gothic"', 'ABSOLUTO'), document.fonts.load('400 18px Grenze', 'a')]).catch(() => { })
      if (morto) return; try { d = new Diretor(tela.current!, matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 900) } catch (e) { console.warn('WebGL indisponível, versão impressa.', e); setGl(false); return }
      d.aoPerder = () => { d?.fechar(); setGl(false) }; setDir(d); d.aoCapitulo((c) => { setCap(c); ambientar(c) }); (window as unknown as { doom: Diretor }).doom = d
      await d.abrir(); clearTimeout(t); if (!morto) { setDemora(false); setAberta(true) }
    })(); return () => { morto = true; clearTimeout(t); d?.fechar() }
  }, [gl])
  useEffect(() => { if (somGuardado()) { const f = () => { void ligarSom(true); setSom(true); removeEventListener('pointerdown', f) }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f) } }, [])
  const abrirMenu = useCallback((v: boolean) => { setMenu(v); dir?.travar(v); efeitos && v && somLigado() && efeitos.folha() }, [dir])
  if (!gl) return <Estatica />
  return <>
    <a className="pular" href="#fim" onClick={(e) => { e.preventDefault(); void dir?.irPara(8) }}>Pular para o arquivo</a>
    <canvas ref={tela} className="prelo" aria-hidden="true" />
    <div className="regua" aria-hidden="true" />
    {demora && !aberta && <p className="espera" role="status">Preparando a tinta</p>}
    <main className="palco" data-aberta={aberta ? '1' : '0'} inert={menu || undefined}>{dir && <Capitulos dir={dir} cap={cap} aberta={aberta} abrirMenu={() => abrirMenu(true)} />}</main>
    {dir && <><header className="barra" data-aberta={aberta ? '1' : '0'}>
      <button className="marca" onClick={() => void dir.irPara(0, 'tinta')} aria-label="Voltar à capa"><svg viewBox="0 0 64 26" aria-hidden="true"><path d="M2 2l25 10-3 12L4 20zM62 2L37 12l3 12 20-4z" /></svg></button>
      <div className="barra-dir"><button className="tinta-btn" aria-pressed={som} onClick={() => { const v = !som; setSom(v); void ligarSom(v).then(() => ambientar(cap)) }}>{som ? 'Som ligado' : 'Som desligado'}</button><button className="tinta-btn" aria-expanded={menu} aria-controls="sumario" onClick={() => abrirMenu(!menu)}>{menu ? 'Fechar' : 'Sumário'}</button></div></header>
      <Lombada dir={dir} cap={cap} aberta={aberta && !menu} />
      <Menu aberto={menu} cap={cap} fechar={() => abrirMenu(false)} ir={(i) => { setMenu(false); dir.travado = false; void dir.irPara(i) }} />
      <Cursor /></>}
  </>
}
