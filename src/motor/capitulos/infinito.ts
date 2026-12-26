import * as T from 'three'
import { Cena } from '../cena'
import { Quadro } from '../quadro'
import { letreiro } from '../chapas'
import { posicoes, incl } from '../mesaDocs'
import { suave, faixa, mix, sair, lim } from '../roteiro'
import { vivo } from '../estado'
import type { Prelo } from '../prelo'
import { Palco } from '../../three/palco'
import { CENAS3D } from '../../three/environments/cenas3d'
// a folha enrola a partir da lombada, sem esticar a impressão
const CURVA = 'if(uAbre>.001){float ka=uAbre*1.25,th=ka*q.x,e=q.z-.026;q=vec3(sin(th)/ka-sin(th)*e,q.y,.026+(1.-cos(th))/ka+cos(th)*e);no=vec3(cos(th)*normal.x-sin(th)*normal.z,normal.y,sin(th)*normal.x+cos(th)*normal.z);}'
const IMPRESSA = 'if(vN.z>.3){vec3 a=texture(uArte,vec2(vQ.x,vQ.y/1.470588+.5)).rgb;float gr=smoothstep(.06,.18,a.g-a.r),k=smoothstep(.36,.24,dot(a,vec3(.3,.59,.11)))*(1.-gr);pre=max(k,pre);vd=gr*(1.-k);h*=.8*(1.-k);}'
const PAGINA = 'if(vN.z>.3&&vQ.z>.018){vec2 c=vec2(vQ.x,vQ.y/1.470588+.5);vec4 q[4]=vec4[4](vec4(.08,.62,.92,.95),vec4(.08,.34,.46,.59),vec4(.50,.34,.92,.59),vec4(.08,.05,.92,.31));for(int i=0;i<4;i++){vec2 m=(q[i].xy+q[i].zw)*.5,b=(q[i].zw-q[i].xy)*.5;vec2 e=abs(c-m)-b;float s=max(e.x,e.y*1.47);pre=max(pre,smoothstep(.004,.002,abs(s)));if(s<0.){float n=vn(c*vec2(7.,5.)+float(i)*9.);h=max(h,estria(dot(c,vec2(.8,.6)),length(fwidth(c)),6.,clamp(n*1.2-.25,0.,.8),2.));pre=max(pre,step(.80,n));}}}'
// 08 — O ARQUIVO. A mesa do salão inclina-se até ser vista de cima; as folhas são DOM.
export class Arquivo extends Cena {
  mesa = this.q({ ordem: 1, borda: 7, camadas: [{ img: 'arq-mesa', d: 1, h: 1, temVerde: false }], uni: { uFoc: { value: 0 } }, frente: `col=mix(col,tinta,uFoc*hac(vP,.8,8.,.8)*.9);` })
  foco = 0; lum = 0
  compor() { const { W, H } = this; this.mesa.ret(0, 0, W * 1.02, H * 1.02); this.mesa.cobrir(W * 1.02, H * 1.02) }
  mover(u: number) { const i = vivo.calmo ? { rx: 0, y: 0, z: 0 } : incl(Math.min(0, u)); this.mesa.rotation.x = -i.rx * Math.PI / 180; this.mesa.position.y = -i.y * this.H; this.mesa.position.z = i.z * this.H; this.lum += (this.foco - this.lum) * (1 - Math.exp(-vivo.dt * 9)); this.mesa.u.uFoc.value = this.lum }
}
const REAIS = ['real-ruinas', 'real-laboratorio', 'real-verde', 'real-biblioteca', 'real-observatorio', 'real-neve', 'real-fortaleza', 'real-espaco', 'real-inversa', 'real-submersa', 'real-engrenagens', 'real-tronoVazio']
const CEUS = [
  'col=mix(col,tinta,hac(vP,.75*smoothstep(-.3,.6,q.y+fbm(q*4.)*.4),9.,.3));', '', 'col=mix(papel,uVerde,ret(vP,.55*smoothstep(-.1,.6,q.y),9.,.5));', 'col=tinta;',
  'col=tinta;{vec2 g=floor(vP/26.);float s=h21(g);col=mix(col,papel,step(.72,s)*smoothstep(.16,.08,length(fract(vP/26.)-.3-.4*h22(g))));}', 'col=mix(col,tinta,hac(vP,.35*smoothstep(-.1,.5,q.y),10.,.05));',
  'col=uVerde;{float n=fbm(vec2(q.x*2.5-uTempo*.02,q.y*7.));col=mix(col,papel,smoothstep(.56,.575,n));}', 'col=tinta;{vec2 g=floor(vP/22.);float s=h21(g);col=mix(col,papel,step(.66,s)*smoothstep(.15,.07,length(fract(vP/22.)-.3-.4*h22(g))));}',
  'col=uVerde;', 'col=mix(uVerde,ESMERALDA,ret(vP,.5+q.y*.9,9.,.2));{float c=sin(q.x*9.+q.y*5.+sin(q.y*11.+uTempo*.7));col=mix(col,ARCANO,smoothstep(.955,.975,c)*step(0.,q.y));}', 'col=mix(col,tinta,hac(vP,.5,9.,.7));', 'col=tinta;col=mix(col,ESMERALDA,ret(vP,.7*smoothstep(.7,.1,length(q-vec2(0.,.1))),10.,.4));',
]
// 09 — MULTIVERSO. Doze quadros da mesma página ganham profundidade; a câmara passa pelas calhas.
export class Multiverso extends Cena {
  fundo = this.q({ ordem: -1000, uni: { uE: { value: 0 }, uN: { value: 0 }, uV: { value: new T.Vector2() } }, transparente: true, frente: `float n=fbm(vP*.006)*.75+vn(vP*.05)*.25;cob=smoothstep(n-.012,n+.012,uE*1.1);col=papel;vec2 d=vP-uV;float r=length(d)/uEsc;float an=atan(d.y,d.x)*16.;float h=h21(vec2(floor(an),1.));
    vec3 pb=mix(papel,tinta,step(.35,h)*smoothstep(.06+.2*h,.8,r)*smoothstep(.055+.10*h,.02,abs(fract(an)-.5)));vec3 pn=mix(tinta,papel,step(.45,h)*smoothstep(.05+.3*h,.9,r)*smoothstep(.06+.12*h,.02,abs(fract(an)-.5)));
    float w=smoothstep(n-.012,n+.012,uN*1.6-r*.4);col=mix(pb,pn,w);` })
  titulos = ['MULTI', 'VERSO'].map((t) => letreiro([t], { fonte: '400 $ "League Gothic"', px: 520, esp: '14px', cor: '#000', contorno: 34, corContorno: '#f00' }))
  letras = this.titulos.map((c) => { const q = new Quadro({ transparente: true, camadas: [{ img: c, d: 1, h: 1, temVerde: false }] }); this.cena.add(q); this.quadros.push(q); return q })
  ps = REAIS.map((img, i) => this.q({ borda: 4.2, camadas: [{ img, d: 1, h: 1.12 }], fundo: CEUS[i] }))
  A: { x: number; y: number; w: number; h: number; r: number }[] = []; P: { x: number; y: number; w: number; h: number }[] = []; F: { x: number; y: number; w: number; h: number }[] = []; Z: [number, number, number][] = []
  compor() {
    const { W, H, ret } = this; this.fundo.ret(0, 0, W * 1.02, H * 1.02); this.fundo.esc = H; this.A = posicoes(W, H, ret)
    const g = ret ? .012 : .010, celas = (l: [number, number[]][], mx: number, my: number) => { const o: { x: number; y: number; w: number; h: number }[] = [], AW = W * (1 - 2 * mx), AH = H * (1 - 2 * my), G = g * Math.min(W, H) * 1.4; let y = 0; const sh = l.reduce((s, [h]) => s + h, 0); for (const [h, ws] of l) { const hh = h / sh * AH, sw = ws.reduce((s, w) => s + w, 0); let x = 0; for (const w of ws) { const ww = w / sw * AW; o.push({ x: -AW / 2 + x + ww / 2, y: AH / 2 - y - hh / 2, w: ww - G, h: hh - G }); x += ww } y += hh } return o }
    this.P = ret ? celas([[1, [3, 2]], [1.1, [2, 3]], [.8, [1, 1]], [1.2, [3, 2]], [.9, [2, 3]], [1, [1, 1]]], .05, .10) : celas([[1, [3, 1.5, 2.6, 1.7]], [1.05, [1.4, 3.2, 1.6, 2.4]], [.86, [2.5, 1.7, 1.4, 3]]], .06, .08)
    this.F = ret ? celas([[1.2, [1]], [1, [1, 1.6]], [.8, [1.4, 1, 1.2]], [.9, [1, 1]], [.8, [1.2, 1, 1.4]], [1, [1]]], .0, .0) : celas([[1.5, [1.3, 3.2, 3.2, 1.3]], [1, [1, 1.5, 1, 1, 1.5, 1]], [.52, [1, 1]]], .0, .0)
    // rota pela profundidade: os quadros ladeiam a câmara, nunca a tapam
    this.Z = REAIS.map((_, i) => { const lado = i % 2 ? 1 : -1, a = [.52, .60, .30, .66, .44, .58][i % 6] * (ret ? .78 : 1), alt = [.10, -.16, .30, .04, -.30, .20][(i * 5) % 6]; return [lado * a * W, alt * H, -(.55 + i * .62) * H * 1.15] })
    this.letras.forEach((q, i) => { const a = this.titulos[i].asp, h = ret ? W * .86 / a : H * .52; q.ret(0, 0, h * a, h); q.esc = h; void i })
  }
  mover(u: number) {
    const { W, H, ret } = this, c = vivo.calmo, V = this.vista, virar = suave(u, -1, -.55), pag = suave(u, -.45, .06), prof = c ? 0 : suave(u, .12, .36), volta = c ? suave(u, .3, .6) : suave(u, .74, .95), via = suave(u, .16, .86), fim = Math.max(0, u - 1)
    this.fundo.u.uE.value = sair(faixa(u, -.8, -.15)); this.fundo.u.uN.value = suave(u, .30, .52)
    const zc = -via * 6.9 * H * 1.15 * (1 - volta), vai = prof * (1 - volta); V.z = c ? 0 : zc; V.x = c ? 0 : (Math.sin(via * 9) * W * .13 + vivo.px * W * .012) * vai; V.y = c ? 0 : (Math.sin(via * 6.2 + 1) * H * .07 + vivo.py * H * .01) * vai; V.rz = c ? 0 : Math.sin(via * 7.3) * .05 * vai
    this.ps.forEach((q, i) => {
      const a = this.A[i], p = this.P[i], f = this.F[i], z = this.Z[i], e = suave(pag * 1.35 - (i % 5) * .08), d = suave(lim(prof * 1.5 - (i % 4) * .14)), vf = suave(lim(volta * 1.4 - ((11 - i) % 5) * .09)), w = 1.05
      let x = mix(a.x, p.x, e), y = mix(-a.y, p.y, e), Zz = 0, wd = mix(a.w, p.w, e), ht = mix(a.h, p.h, e); const kx = z[0] / 1, nat = Math.min(W * .62, H * .78)
      Zz = Math.sin(pag * Math.PI) * -H * .35 * (.4 + (i % 3) * .5); x = mix(x, kx, d); y = mix(y, z[1], d); Zz = mix(Zz, z[2], d); wd = mix(wd, nat * (i % 3 === 0 ? 1.15 : .84), d); ht = mix(ht, nat * (i % 3 === 1 ? 1.12 : .84), d)
      x = mix(x, f.x, vf); y = mix(y, f.y, vf); Zz = mix(Zz, 0, vf); wd = mix(wd, f.w, vf); ht = mix(ht, f.h, vf); const enc = 1 - fim * .55; q.ret(x * enc, y * enc, wd, ht); q.position.z = Zz + (V.z ? 0 : 0); const sk = [.02, -.03, .015, -.01][i % 4] * wd * pag; q.cantos(-wd / 2 - sk, -ht / 2, wd / 2 - sk, -ht / 2 + sk * .3, wd / 2 + sk, ht / 2, -wd / 2 + sk, ht / 2 - sk * .3)
      q.rotation.z = (-a.r * Math.PI / 180) * (1 - e) + vai * (i % 2 ? -.05 : .06) + fim * (i % 2 ? .2 : -.2); q.rotation.y = c ? 0 : (Math.sin(pag * Math.PI) * (i % 2 ? .7 : -.7)) + d * (1 - vf) * (i % 2 ? -.42 : .42); q.rotation.x = c ? 0 : Math.sin(pag * Math.PI) * .3 * ((i % 3) - 1)
      const im = q.camadas[0]; q.esc = Math.max(ht, wd) * w; q.cam.x = c ? 0 : (V.x / W) * .12 + vivo.px * .01; im.op = 1; im.risca = sair(faixa(u, -.62 + i * .03, -.1 + i * .03)); q.u.uRevela.value = sair(faixa(u, -.95 + (i % 5) * .04, -.45 + (i % 5) * .04))
      const dist = V.z - Zz; q.visible = u > -1 && (dist > -999999) && Zz < V.z + this.H * 1.2; q.renderOrder = Math.round(Zz) + (i === 11 ? .5 : 0); void virar
    })
    // MULTI | VERSO: palavras em planos diferentes que se arrumam numa só composição
    this.letras.forEach((q, i) => { const s = i ? 1 : -1, a = suave(u, .02, .2), r = suave(u, .30, .62); q.visible = !c && u > .02 && u < .80; const zz = V.z - H * mix(i ? 3.6 : 1.4, .02, r) - H * .3, k = 1 + (V.z - zz) / this.distancia; q.position.set(V.x + (ret ? 0 : s * W * mix(.30, .235, r) * k), V.y + (ret ? -s * H * .15 : s * H * mix(-.16, 0, r)) * k, zz); q.rotation.z = V.rz; q.scale.setScalar(mix(1, 1.0, r)); const l = q.camadas[0]; l.risca = sair(a); l.op = 1 - suave(u, .66, .76); q.renderOrder = Math.round(zz); q.u.uP.value = 0 })
    this.fundo.position.set(V.x, V.y, V.z - this.distancia * 4); this.fundo.scale.setScalar(5); this.fundo.rotation.z = V.rz; (this.fundo.u.uV.value as T.Vector2).set(-V.x * .3, -V.y * .3); this.fundo.renderOrder = -99999; this.fuga.x = -V.x * .5; this.fuga.y = -V.y * .5
  }
  distancia = 1000
  antes(p: Prelo) { this.distancia = p.dist }
}
// 10 — ABSOLUTO. O título é o que a tinta não tocou.
export class Absoluto extends Cena {
  papel: [number, number, number] = [.043, .047, .039]
  tit = letreiro(['ABSOLUTO'], { fonte: '400 $ "League Gothic"', px: 620, esp: '6px' })
  titV = letreiro(['ABSO', 'LUTO'], { fonte: '400 $ "League Gothic"', px: 520, esp: '6px', al: 'center', entre: .84 })
  p = this.q({ ordem: 1, uni: { uTit: { value: null as unknown as T.Texture }, uTg: { value: new T.Vector4(1, 1, 0, 0) }, uAp: { value: 0 }, uCheia: { value: 0 }, uFecha: { value: 0 }, uAng: { value: 0 }, uSil: { value: 0 } }, fundo: 'col=tinta;',
    camadas: [{ img: 'abs-arquitetura', d: 1.8, h: 1.75, temVerde: false }],
    frente: `{float r=length(q),an=atan(q.y,q.x);vec3 arq=col;col=tinta;
      vec2 g=floor(vP/34.);float s=h21(g);vec2 o=fract(vP/34.)-.5-(h22(g)-.5)*.7;float es=step(.80,s)*max(smoothstep(.10,.05,length(o)),step(.965,s)*smoothstep(.05,.0,min(abs(o.x),abs(o.y)))*smoothstep(.42,.1,length(o)));col=mix(col,s>.985?ARCANO:papel,es*step(.12,r));
      float nb=fbm(vec2(an*2.+r*3.-uTempo*.02,r*4.-uTempo*.03));col=mix(col,papel,ret(vP,.42*smoothstep(.5,.8,nb)*smoothstep(.2,.6,r),9.,.5));
      float a2=an*54.+uAng*3.;float id=floor(a2),h=h21(vec2(id,4.));float ini=mix(.16+.5*h,1.6,uFecha);float ray=step(.34,h)*smoothstep(ini,ini+.02,r)*smoothstep(.5,.5-.36*h*smoothstep(.1,1.1,r),abs(fract(a2)-.5));col=mix(col,papel,ray);
      vec2 u2=rot(uAng)*q;vec2 l=(u2*uX[0].z+uX[0].xy)/uG[0]+.5;vec4 A=l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.?texture(uT[0],l):vec4(0.);float al=nit(A.a)*uAp;col=mix(col,mix(papel,tinta,max(nit(A.r),nit(A.b))),al);
      vec2 t=(q-uTg.zw)/uTg.xy+.5;float T=t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.?nit(texture(uTit,t).r):0.;float bo=t.x>-.02&&t.x<1.02&&t.y>-.02&&t.y<1.02?smoothstep(.02,.3,textureLod(uTit,t,3.).r):0.;
      col=mix(col,tinta,max(T,bo)*uSil);float n=fbm(vP*.012)*.6+vn(vP*.06)*.12+t.x*.28;col=mix(col,papel,T*smoothstep(n-.01,n+.01,uCheia*1.05));
      float rr=mix(1.6,.052,uFecha);float nn=(fbm(vec2(an*3.,r*5.))-.5)*.5;float dentro=smoothstep(rr*(1.+nn)+.004,rr*(1.+nn)-.004,r);vec3 lz=mix(papel,tinta,hac(vP,.5*smoothstep(rr*.5,rr,r),7.,.8));col=mix(tinta,mix(col,lz,smoothstep(.55,.85,uFecha)),dentro);}` })
  compor() { const { W, H, ret, p } = this; p.ret(0, 0, W + 4, H + 4); p.esc = ret ? H * .72 : Math.max(H, W / 1.777); const t = ret ? this.titV : this.tit; p.u.uTit.value = t.tex; const w = (ret ? .86 : .90) * W / p.esc, h = w / t.asp; (p.u.uTg.value as T.Vector4).set(w, h, 0, ret ? .05 : 0) }
  mover(u: number) {
    const c = vivo.calmo, U = this.p.u; U.uAp.value = 1 - suave(u, .56, .66); U.uSil.value = suave(u, .10, .26); U.uCheia.value = suave(u, .24, .44) * (1 - suave(u, .55, .66)); U.uFecha.value = suave(u, .54, .78); U.uAng.value = c ? 0 : -.35 + u * .55 + vivo.tempo * .006
    this.p.cam.z = c ? 0 : .55 * suave(u, -.8, .6); this.p.cam.x = c ? 0 : vivo.px * .02; this.p.cam.y = c ? 0 : vivo.py * .02
  }
}
// 11 — CONTRACAPA. A revista fechada, sobre papel.
export class Fim extends Cena {
  capa = this.q({ ordem: 3, borda: 3, camadas: [{ img: 'doom-costas', d: 1, h: .80, y: -.115, x: .0 }, { img: 'doom-lettering', d: 1, h: .185, y: .385 }], frente: `float e=q.x+uC[1].x/uEsc;col=mix(col,tinta,smoothstep(.0035,.0015,abs(e-.022))*.8);if(e<.022)col=mix(col,tinta,hac(vP,.35,5.,1.57));{float n=fbm(vec2(q.x*4.-uTempo*.02,q.y*16.));if(col.g>.8&&q.y<-.30&&n>.58)col=mix(col,tinta,.0);}` })
  folhas = this.q({ ordem: 2, borda: 2, frente: `col=mix(papel*.96,tinta,hac(vP,.4,4.,uC[0].x>-1.?0.:.0));` })
  chao = this.q({ ordem: 1, transparente: true, frente: `vec2 d=max(abs(vP)-uC[2]*.80,0.);float a=smoothstep(uC[2].x*.24,0.,length(d));cob=ret(vP,a*.8,8.,.5);col=tinta;` })
  // a revista modelada; a arte da capa é a chapa original, impressa sobre a folha curva
  p3 = new Palco(CENAS3D.revista); arte = new T.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); uC = { uArte: { value: this.arte.texture as T.Texture }, uAbre: { value: 0 } }; private impressa = ''; private tiragem = 0; private orto = new T.OrthographicCamera(-1, 1, 1, -1, -10, 10)
  v = this.q({ ordem: 3, transparente: true, camadas: [{ img: this.p3, d: 1e6, h: 1.4 }] })
  constructor() { super(); this.palcos = [this.p3]; this.arte.texture.anisotropy = 4; this.p3.aoCarregar = (p) => { p.vestir('capa', this.uC, IMPRESSA, CURVA); p.vestir('miolo', {}, PAGINA) } }
  r = { x: 0, y: 0, w: 1, h: 1 }
  compor() { const { W, H, ret } = this, h = ret ? H * .43 : H * .80, w = h * .68, x = ret ? 0 : W * .235, y = ret ? H * .205 : H * .005; this.r = { x, y, w, h }; this.capa.ret(x, y, w, h); this.capa.esc = h; this.folhas.ret(x + w * .5 + 3, y - 5, 12, h - 6); this.folhas.cantos(-7, -h / 2 - 5, 9, -h / 2 + 3, 9, h / 2 - 9, -7, h / 2 - 2); this.chao.ret(x + 26, y - 26, w * 1.3, h * 1.16); const a = 3.889; void a; this.capa.camadas[1].h = .60 / 3.889; this.capa.camadas[1].y = .385; this.v.ret(x, y, h * 1.5, h * 1.4); this.v.esc = h; this.p3.medida(h * 1.5, h * 1.4, vivo.dpr); this.impressa = '' }
  mover(u: number) { const k = this.capa.camadas; k[1].risca = sair(faixa(u, -.5, .0)); k[0].hachura = 1; this.capa.position.x = this.r.x - vivo.px * 2; (this.capa.u.uMis.value as T.Vector2).set(1.2, -.8)
    // enquanto o modelo não chega fica a revista plana, no mesmo sítio; a sombra nunca aparece sozinha
    const viva = this.escolher([this.v]) && this.p3.pronta && this.capa.pronto; this.v.visible = viva; this.capa.visible = this.folhas.visible = !viva; this.chao.visible = this.capa.pronto; if (!viva) return
    // de frente, coincide com o rectângulo do colapso; depois pousa em três quartos e entreabre a capa
    const c = vivo.calmo, e = c ? 1 : suave(u, .02, .55), ay = c ? .42 : -.36 * suave(u, .02, .34) + .82 * suave(u, .38, .92) + vivo.px * .16 * e, ax = .10 * e - (c ? 0 : vivo.py * .08 * e), cam = this.p3.cam, D = 5.2; cam.fov = 2 * Math.atan(1.470588 * .7 / (D - .026)) * 180 / Math.PI
    cam.position.set(.5 + Math.sin(ay) * D * Math.cos(ax), Math.sin(ax) * D, Math.cos(ay) * D * Math.cos(ax)); cam.lookAt(.5, 0, 0); cam.updateProjectionMatrix(); this.uC.uAbre.value = suave(u, .30, .9) * (.50 + (c ? 0 : .035 * Math.sin(vivo.tempo * .8) + .10 * vivo.px)); this.p3.versao = this.tiragem * 1000 + Math.round(this.uC.uAbre.value * 400)
  }
  antes(p: Prelo) { // imprime a arte da capa uma vez por tamanho
    if (this.falhou || !this.p3.pronta || !this.capa.pronto) return; const { w, h } = this.r, k = this.capa.camadas[1].risca ?? 1, ch = [w, h, vivo.dpr, k.toFixed(3)].join(); if (ch === this.impressa) return; this.impressa = ch
    const o = this.orto; o.left = -w / 2; o.right = w / 2; o.top = h / 2; o.bottom = -h / 2; o.updateProjectionMatrix(); this.arte.setSize(Math.round(w * vivo.dpr * 1.3), Math.round(h * vivo.dpr * 1.3)); const q = this.capa, px = q.position.x, py = q.position.y; q.position.set(0, 0, 0); q.visible = true; q.updateMatrixWorld(); q.atualizar(); const m = p.r.getRenderTarget(); p.r.setRenderTarget(this.arte); p.r.setClearColor(0xffffff, 1); p.r.clear(); p.r.render(q, o); p.r.setRenderTarget(m); q.visible = false; q.position.set(px, py, 0); this.tiragem++
  }
}
export { REAIS }
