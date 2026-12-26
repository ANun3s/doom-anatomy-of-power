import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Diretor } from '../motor/diretor'
import { Legenda as L, Titulo as T } from './Texto'
import { Chamadas, LinhaDeTinta, Planta } from './Linhas'
import { ArquivoMesa } from './ArquivoMesa'
import { useJanela, useTempo } from './registo'
import { CAPITULOS, suave } from '../motor/roteiro'
import { vivo } from '../motor/estado'
import { efeitos, somLigado } from '../motor/som'
const Cap = ({ i, children, de = -.999, ate = 1.999 }: { i: number; children: ReactNode; de?: number; ate?: number }) => { const r = useJanela<HTMLElement>(i, de, ate); return <section ref={r} className={`cap cap-${CAPITULOS[i].id}`} aria-label={`Capítulo ${i}: ${CAPITULOS[i].nome}`}>{children}</section> }
// Anotação marginal: descoberta opcional, por clique ou teclado
function Margem({ cap, de, ate, className, rotulo, children }: { cap: number; de: number; ate: number; className: string; rotulo: string; children: string }) { const [v, setV] = useState(false), r = useJanela<HTMLDivElement>(cap, de, ate, (on) => { if (!on) setV(false) }); return <div ref={r} className={`margem ${className}`} data-v={v ? '1' : '0'}><button aria-expanded={v} aria-label={rotulo} data-cursor="Inspecionar" onClick={() => { setV(!v); if (somLigado()) efeitos.folha() }}><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v32M9 12c10-8 22 0 11 8S12 34 30 30" /></svg></button><p hidden={!v}>{children}</p></div> }
const Barras = () => { let x = 0; return <svg className="barras" viewBox="0 0 96 46" aria-hidden="true">{[2, 1, 3, 1, 1, 4, 2, 1, 1, 3, 2, 2, 1, 4, 1, 2, 3, 1, 1, 2, 4, 1, 2, 1, 3, 1, 2].map((w, i) => { const p = x; x += w * 1.7; return i % 2 ? null : <rect key={i} x={p} width={w * 1.7} height={i % 6 ? 38 : 44} /> })}</svg> }

function Divisoria({ dir }: { dir: Diretor }) {
  const r = useRef<HTMLButtonElement>(null), [v, setV] = useState(0), alvo = useRef(0), pega = useRef(false), livre = useRef(true)
  const por = (x: number) => { alvo.current = Math.max(-1, Math.min(1, x)); setV(Math.round(alvo.current * 100)) }
  useEffect(() => { const m = (e: PointerEvent) => { if (vivo.u[6] <= 0 || vivo.u[6] >= .55) return; if (pega.current || (e.pointerType === 'mouse' && livre.current)) por((e.clientX / innerWidth * 2 - 1) / .82 + (e.clientY / innerHeight - .5) * -.0) }, up = () => { pega.current = false }; addEventListener('pointermove', m, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); return () => { removeEventListener('pointermove', m); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) } }, [])
  useTempo(6, -1, 1.2, (u) => { vivo.divisao += (alvo.current - vivo.divisao) * (vivo.calmo ? 1 : 1 - Math.exp(-vivo.dt * 14)); const b = r.current; if (!b) return; const k = 1 - suave(u, .40, .55); b.style.transform = `translate3d(calc(${(vivo.divisao * .82 * vivo.W / 2).toFixed(1)}px - 50%), -50%, 0)`; b.style.opacity = String(Math.min(1, Math.max(0, (u + .1) * 8)) * k); b.style.pointerEvents = k > .5 && u > 0 ? '' : 'none'; b.tabIndex = k > .5 && u > 0 ? 0 : -1 })
  void dir
  return <button ref={r} className="divisoria" role="slider" aria-label="Divisão entre ciência e magia" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={v} aria-valuetext={v < -20 ? 'Mais magia' : v > 20 ? 'Mais ciência' : 'Em equilíbrio'} data-cursor="Arrastar" onPointerDown={(e) => { pega.current = true; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => { if (pega.current && e.pointerType !== 'mouse') por((e.clientX / innerWidth * 2 - 1) / .82) }} onKeyDown={(e) => { const d = e.key === 'ArrowLeft' ? -.12 : e.key === 'ArrowRight' ? .12 : e.key === 'Home' ? -2 : e.key === 'End' ? 2 : 0; if (d) { e.preventDefault(); livre.current = false; por(alvo.current + d) } }}><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" /><path d="M22 20L11 30l11 10M38 20l11 10-11 10" /></svg></button>
}
export function Capitulos({ dir, cap, aberta, abrirMenu }: { dir: Diretor; cap: number; aberta: boolean; abrirMenu: () => void }) {
  const capa = useRef<HTMLDivElement>(null), [cred, setCred] = useState(0); useEffect(() => { dir.secaoCapa = capa.current; return () => { dir.secaoCapa = null } }, [dir])
  const nav = useJanela<HTMLElement>(11, -.12, 3)
  useEffect(() => { if (cap !== 11) setCred(0) }, [cap])
  const abrir = () => dir.lenis.scrollTo(dir.alvo(1), { duration: 2.6, lock: false, easing: (t: number) => t < .5 ? 2 * t * t : 1 - (1 - t) ** 2 * 2 })
  return <>
    <Cap i={0} ate={1.9}><div ref={capa} className="capa-folha" data-aberta={aberta ? '1' : '0'}>
      <h1 className="so-leitor">DOOM</h1>
      <div className="capa-texto"><p className="capa-sub">A anatomia do poder</p><p className="capa-frase">Quanto de um homem permanece quando ele conquista tudo?</p><button className="abrir" onClick={abrir} data-cursor="Abrir">Abrir a edição</button></div>
      <div className="capa-pe"><Barras /><p>Edição 001<br />Doze capítulos, três tintas</p></div>
      <div className="provas-cor" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <svg className="carimbo" viewBox="0 0 220 220" aria-hidden="true"><defs><path id="arco" d="M110 110m-82 0a82 82 0 1 1 164 0a82 82 0 1 1 -164 0" /></defs><circle cx="110" cy="110" r="104" /><circle cx="110" cy="110" r="62" /><text><textPath href="#arco" textLength="500">Arquivo de Doomstadt  Consulta restrita  </textPath></text><path d="M66 92l38 16-4 20-28-6zM154 92l-38 16 4 20 28-6z" /></svg></div></Cap>

    <Cap i={1}><h2 className="so-leitor">Latvéria</h2>
      <L cap={1} de={.06} ate={.36} className="p-lat1">Existe um pequeno país entre montanhas onde até o silêncio parece obedecer a alguém.</L>
      <L cap={1} de={.24} ate={.52} bolso={[.37, .54]} modo="corte" className="p-lat2">Nas ruas, seu nome é pronunciado com reverência. Além das fronteiras, com temor.</L>
      <T cap={1} de={.54} ate={.82} estilo="impacto" como="p" className="p-lat3">Um reino. Uma vontade.</T></Cap>

    <Cap i={2} ate={1.999}><T cap={2} de={-.02} ate={1.02} bolso={[-.02, .10]} estilo="impressao" className="p-mem-t">Antes da máscara</T>
      <L cap={2} de={.03} ate={1.02} bolso={[.03, .22]} className="p-mem1">Antes do metal, havia um menino.</L>
      <L cap={2} de={.28} ate={1.02} bolso={[.26, .50]} modo="diagonal" className="p-mem2">Antes do trono, uma família.</L>
      <L cap={2} de={.52} ate={1.02} bolso={[.60, 1.2]} modo="corte" className="p-mem3">E antes de qualquer ambição de conquistar o mundo, existia o desejo de recuperar aquilo que ele havia perdido.</L>
      <Margem cap={2} de={.52} ate={.98} className="p-mem-n" rotulo="Anotação ao lado do medalhão">A corrente partiu na fuga. Ele nunca a trocou.</Margem><LinhaDeTinta /></Cap>

    <Cap i={3}><T cap={3} de={-.05} ate={.46} estilo="tecnico" className="p-exp-t">O preço do conhecimento</T>
      <L cap={3} de={.10} ate={.44} className="p-exp1">Victor acreditava que todo mistério possuía uma resposta.</L>
      <L cap={3} de={.34} ate={.66} modo="corte" className="p-exp2">Se a ciência ainda desconhecia o caminho, ele próprio o construiria.</L>
      <T cap={3} de={.68} ate={.99} estilo="impacto" como="p" className="p-exp3">A obsessão pelo impossível.</T></Cap>

    <Cap i={4}><T cap={4} de={.02} ate={.24} estilo="fratura" className="p-rup-t">Ruptura</T>
      <L cap={4} de={.22} ate={.38} className="p-rup1">Um cálculo.</L><L cap={4} de={.36} ate={.53} modo="corte" className="p-rup2">Uma escolha.</L><L cap={4} de={.54} ate={.74} modo="diagonal" className="p-rup3">Um instante impossível de desfazer.</L>
      <T cap={4} de={.73} ate={.89} estilo="fratura" como="p" className="p-rup4">Sacrifício</T></Cap>

    <Cap i={5}><T cap={5} de={-.12} ate={1.0} estilo="gravura" className="p-mas-t">A máscara</T>
      <L cap={5} de={.06} ate={.52} bolso={[.06, .50]} className="p-mas1">O metal escondia as cicatrizes que o mundo podia ver.</L>
      <L cap={5} de={.55} ate={1.0} modo="corte" className="p-mas2">As outras permaneceram intactas.</L><Chamadas />
      <Margem cap={5} de={.40} ate={.96} className="p-mas-n" rotulo="Marca gravada no interior da máscara">Por dentro, uma inicial riscada: V. Alguém tentou apagá-la com a própria unha.</Margem></Cap>

    <Cap i={6}><h2 className="duplo" aria-label="Ciência e magia"><T cap={6} de={-.05} ate={.46} estilo="esquerda" como="p" className="p-dua-c">Ciência</T><T cap={6} de={.02} ate={.46} estilo="direita" como="p" className="p-dua-m">Magia</T></h2>
      <L cap={6} de={.05} ate={.40} className="p-dua1">Para Victor, as fronteiras do conhecimento sempre foram provisórias.</L>
      <L cap={6} de={.18} ate={.50} modo="corte" className="p-dua2">Máquinas poderiam ser construídas. Feitiços poderiam ser aprendidos.</L>
      <L cap={6} de={.80} ate={1.02} modo="diagonal" className="p-dua3">Restava descobrir até onde sua vontade poderia chegar.</L><Divisoria dir={dir} /><Planta /></Cap>

    <Cap i={7}><T cap={7} de={-.02} ate={.30} estilo="monumento" className="p-sob-t">O soberano</T>
      <L cap={7} de={.12} ate={.38} className="p-sob1">Um país inteiro passou a conhecer sua ideia de ordem.</L>
      <L cap={7} de={.36} ate={.60} modo="corte" className="p-sob2">A segurança tinha um preço. A liberdade também.</L>
      <T cap={7} de={.82} ate={1.05} estilo="monumento" como="p" className="p-sob3">Quem julga o soberano?</T></Cap>

    <Cap i={8} de={-.98} ate={1.5}><T cap={8} de={-.06} ate={1.0} estilo="carimbo" className="p-arq-t">O arquivo</T><ArquivoMesa dir={dir} ativo={cap === 8} /></Cap>

    <Cap i={9}><h2 className="so-leitor">Multiverso</h2>
      <L cap={9} de={.04} ate={.26} className="p-mul1">Imagine todas as decisões que poderiam ter sido diferentes.</L>
      <L cap={9} de={.36} ate={.54} modo="corte" className="p-mul2">Todas as vidas que poderiam ter existido.</L>
      <L cap={9} de={.60} ate={.78} modo="diagonal" className="p-mul3">Todas as versões de um homem incapaz de aceitar a própria derrota.</L></Cap>

    <Cap i={10}><h2 className="so-leitor">Absoluto</h2>
      <L cap={10} de={.40} ate={.58} className="p-abs1">Quando o poder deixa de encontrar resistência, o que resta para conquistar?</L>
      <T cap={10} de={.88} ate={1.12} estilo="impacto" como="p" className="p-abs2">A si mesmo.</T></Cap>

    <Cap i={11} ate={3}><div className="fim-texto"><T cap={11} de={-.25} ate={3} estilo="impacto" className="p-fim-t">Todo império começa com uma ideia.</T>
      <L cap={11} de={-.08} ate={3} className="p-fim1">O perigo começa quando essa ideia não admite limites.</L>
      <nav ref={nav} className="fim-nav" aria-label="Fim da edição"><button onClick={() => void dir.irPara(0, 'virada')} data-cursor="Voltar">Ler novamente</button><button onClick={abrirMenu}>Explorar capítulos</button><button onClick={() => void dir.irPara(8)}>Consultar arquivo</button><button aria-expanded={cred > 0} onClick={() => setCred(cred ? 0 : 1)}>Créditos</button></nav>
      <div className="creditos" hidden={!cred} data-alt={cred === 2 ? '1' : '0'}>{cred === 2 ? <><p>Roteiro: um homem que não aceita correções.</p><p>Arte: a sombra dele.</p><p>Agradecimentos: nenhum foi autorizado.</p></> : <><p>Projeto conceitual independente, sem vínculo com a Marvel ou a Disney. Doutor Destino e Victor Von Doom pertencem à Marvel.</p><p>Personagem criado por Stan Lee e Jack Kirby. Ilustrações, cenários, letras e sons foram feitos para esta edição. Fontes Grenze Gotisch, Grenze e League Gothic, licença OFL.</p></>}<button onClick={() => setCred(cred === 2 ? 1 : 2)}>{cred === 2 ? 'Página oficial' : 'Página censurada'}</button></div></div></Cap>
  </>
}
