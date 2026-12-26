import * as T from 'three'
import { Cena } from '../cena'
import { letreiro } from '../chapas'
import { suave, faixa, mix, sair, lim, escalaCamada } from '../roteiro'
import { vivo } from '../estado'
import { Palco } from '../../three/palco'
import { CENAS3D } from '../../three/environments/cenas3d'

// 00 — CAPA. O lettering nasce em três chapas: contorno, preto, verde.
export class Capa extends Cena {
  abre = 0
  laje = this.q({ ordem: 1, borda: 0, uni: { uA: { value: 0 } }, fundo: `float g=clamp(.62-(vP.y-uC[0].y)/(uC[2].y-uC[0].y)*.9,0.,.9);col=mix(VERDE,ESMERALDA,ret(vP,g,9.,.5));col=mix(col,TINTA,hac(vP,clamp(g*1.5-.55,0.,.8),9.,-.6));
   float r=fbm(vP*.006)*.6+vn(vP*.05)*.15+.25*(.5+vP.x/(uC[1].x-uC[0].x));cob=smoothstep(r-.01,r+.01,uA*1.1);` })
  letras = this.q({ ordem: 2, transparente: true, camadas: [{ img: 'doom-lettering', d: 1, h: 1 }] })
  busto = this.q({ ordem: 3, transparente: true, camadas: [{ img: 'doom-busto', d: 1, h: 1 }] })
  marcas = this.q({ ordem: 0, frente: `vec2 m=abs(vP)-uC[2]+26.;float d=length(m);float k=smoothstep(1.,0.,abs(d-8.))+smoothstep(.8,0.,min(abs(m.x),abs(m.y)))*step(max(abs(m.x),abs(m.y)),14.);col=mix(col,TINTA,clamp(k,0.,1.)*step(vn(vP*.01+3.),uP*1.4));` })
  compor() {
    const { W, H, ret } = this, l = ret ? W * .96 : Math.min(W * .92, H * 1.86), h = l / 3.889
    this.marcas.ret(0, 0, W, H)
    const yl = ret ? H * .5 - h * .5 - H * .085 : H * .5 - h * .5 - H * .065
    this.letras.ret(ret ? 0 : -W * .012, yl, l, h); this.letras.esc = h
    if (ret) this.laje.ret(0, 0, W, H).cantos(-W * .5, -H * .5, W * .5, -H * .5, W * .5, H * .16, -W * .5, H * .02)
    else this.laje.ret(0, 0, W, H).cantos(W * .10, -H * .5, W * .5, -H * .5, W * .5, H * .34, W * .245, H * .24)
    const bh = ret ? Math.min(H * .66, W * 1.42) : H * .815; this.busto.ret(ret ? W * .06 : W * .5 - bh * .47, -H * .5 + bh * .5 - 4, bh * .834, bh); this.busto.esc = bh
    this.base = { bx: this.busto.position.x, by: this.busto.position.y, lx: this.letras.position.x }
  }
  base = { bx: 0, by: 0, lx: 0 }
  mover() {
    const a = this.abre, L = this.letras.camadas[0], B = this.busto.camadas[0]
    this.marcas.u.uP.value = faixa(a, 0, .22); L.riscaH = sair(faixa(a, .04, .26)) * 1.05; L.risca = sair(faixa(a, .14, .52)); L.riscaV = sair(faixa(a, .34, .68)); L.op = a > .02 ? 1 : 0
    this.laje.u.uA.value = sair(faixa(a, .36, .74)); B.risca = sair(faixa(a, .20, .62)); B.riscaH = sair(faixa(a, .42, .84)); B.riscaV = sair(faixa(a, .38, .74)); B.op = 1; this.busto.u.uRevela.value = sair(faixa(a, .16, .5))
    this.busto.position.x = this.base.bx - vivo.px * 7; this.busto.position.y = this.base.by + vivo.py * 3; this.letras.position.x = this.base.lx + vivo.px * 5
    const mi = this.letras.u.uMis.value as T.Vector2; mi.set(1.3 + 5 * (1 - suave(a, .4, .8)), -.9)
  }
}

const NEVOA = (y: number, s: number, d: string) => `{vec2 z=l;float bn=exp(-pow((z.y-(${y.toFixed(2)}))*${(5.5).toFixed(1)},2.));float n=fbm(vec2(z.x*3.4*uG[0].x-uTempo*${(.016 * s).toFixed(4)}+${s}.,z.y*9.+${s}.))*bn;float m=smoothstep(.40,.415,n*${d});col=mix(col,papel,m);col=mix(col,tinta,smoothstep(.016,.004,abs(n*${d}-.41))*step(.42,vn(z*vec2(26.,8.)+${s}.)));col=mix(col,tinta,m*hac(z*vec2(900.,900.),.16*smoothstep(.62,.42,n*${d}),11.,0.));}`
// 01 — LATVÉRIA. Oito planos: céu, serra, serra próxima, letreiro, castelo, cidade, pinheiros, torres.
export class Latveria extends Cena {
  titulo = letreiro(['Latvéria'], { fonte: '900 $ "Grenze Gotisch Variable"', px: 420, esp: '-6px', contorno: 26 })
  p = this.q({
    borda: 5, camadas: [
      { img: 'lat-montanhas-longe', d: 5.2, h: .84, y: .0, temVerde: false },
      { img: 'lat-montanhas-perto', d: 3.4, h: .9, y: -.10, temVerde: false, glsl: NEVOA(-.02, 3, '1.25') },
      { img: 'lat-castelo', d: 1.9, h: 1.02, y: .015, temVerde: false, glsl: NEVOA(-.30, 7, '1.3') },
      { img: this.titulo, d: 1.75, h: .36, y: .27, temVerde: false, glsl: NEVOA(-.36, 5, '1.3').replace('))*bn;', '))*bn*uX[3].w;') },
      { img: 'lat-cidade', d: 1.36, h: .8, y: -.235, glsl: NEVOA(-.33, 11, '1.2') },
      { img: 'lat-pinheiros', d: 1.0, h: .66, y: -.36, temVerde: false },
      { img: 'lat-torres', d: .74, h: 1.24, y: .0, temVerde: false },
    ],
    uni: { uFaixa: { value: 0 }, uRaio: { value: 0 } },
    fundo: `{vec2 z=q+vec2(uX[0].x*.4,0.);float n=fbm(vec2(z.x*1.9-uTempo*.012,z.y*5.2)+vec2(0,4.));float nu=smoothstep(.45,.75,n+z.y*.42+uP*.12);
     col=mix(col,tinta,hac(z*900.,nu*.95,10.,.10+n*.35));col=mix(col,tinta,smoothstep(.80,.83,n+z.y*.40+uP*.14));
     float fx=z.x*1.1+z.y*1.7;float cu=sin(z.x*3.2+1.)*.09+.30+.05*sin(z.x*7.+uTempo*.25);float bw=.085*(.5+.9*vn(vec2(z.x*2.4,2.)));float fr=smoothstep(uFaixa*3.1-1.55,uFaixa*3.1-1.62,z.x);
     float bd=smoothstep(bw,bw-.006,abs(z.y-cu))*fr;col=mix(col,uVerde,bd*(1.-hac(z*900.,.30+.4*abs(z.y-cu)/bw,11.,.10)));
     if(uRaio>0.){float x0=.56,y=z.y;float x=x0+(vn(vec2(y*14.,floor(uTempo*.11)))-.5)*.16+(vn(vec2(y*50.,1.))-.5)*.03;float b=smoothstep(.0052,.002,abs(z.x-x))*step(.10,y);col=mix(col,b>.5?papel:col,uRaio);col=mix(col,tinta,uRaio*smoothstep(.010,.007,abs(z.x-x))*step(.10,y)*(1.-b));}}`,
    frente: `if(q.y<-.56)col=tinta;`,
  })
  // o país modelado: um só voo, do vale à janela da torre-mestra
  p3 = new Palco(CENAS3D.latveria)
  v = this.q({ borda: 5, camadas: [{ img: this.p3, d: 1e6, h: 1 }, { img: this.titulo, d: 1.75, h: .36, y: .27, temVerde: false, glsl: NEVOA(-.36, 5, '1.3').replace('))*bn;', '))*bn*uX[1].w;').replace('uG[0].x', 'uG[1].x') }], uni: { uFaixa: { value: 0 }, uRaio: { value: 0 } },
    fundo: `{vec2 z=q+vec2(0.,0.);float n=fbm(vec2(z.x*1.9-uTempo*.012,z.y*5.2)+vec2(0,4.));float nu=smoothstep(.45,.75,n+z.y*.42+uP*.12);
     col=mix(col,tinta,hac(z*900.,nu*.95,10.,.10+n*.35));col=mix(col,tinta,smoothstep(.80,.83,n+z.y*.40+uP*.14));
     float fx=z.x*1.1+z.y*1.7;float cu=sin(z.x*3.2+1.)*.09+.30+.05*sin(z.x*7.+uTempo*.25);float bw=.085*(.5+.9*vn(vec2(z.x*2.4,2.)));float fr=smoothstep(uFaixa*3.1-1.55,uFaixa*3.1-1.62,z.x);
     float bd=smoothstep(bw,bw-.006,abs(z.y-cu))*fr;col=mix(col,uVerde,bd*(1.-hac(z*900.,.30+.4*abs(z.y-cu)/bw,11.,.10)));
     if(uRaio>0.){float x0=.56,y=z.y;float x=x0+(vn(vec2(y*14.,floor(uTempo*.11)))-.5)*.16+(vn(vec2(y*50.,1.))-.5)*.03;float b=smoothstep(.0052,.002,abs(z.x-x))*step(.10,y);col=mix(col,b>.5?papel:col,uRaio);col=mix(col,tinta,uRaio*smoothstep(.010,.007,abs(z.x-x))*step(.10,y)*(1.-b));}}`,
  })
  constructor() { super(); this.palcos = [this.p3]; this.reservas = [this.p]; this.p3.vivo = true }
  compor() { const w = this.v.camadas[1]; w.h = this.ret ? .165 : .34; w.y = this.ret ? .40 : .285; const t = this.p.camadas; const r = this.ret; t[3].h = r ? .165 : .36; t[3].y = r ? .40 : .272; t[6].op = 1; t[6].h = r ? 1.0 : 1.66 }
  dolly(u: number) { return 1.52 * suave(u, .56, 1.02) + .14 * suave(u, 0, .5) + .10 * Math.max(0, u - 1) }
  mover(u: number) {
    const { W, H, ret, p } = this, m = 1 - suave(u, -.30, .16), c = vivo.calmo, z = c ? 0 : this.dolly(u)
    const mx = m * W * (ret ? .06 : .085), my = m * H * (ret ? .16 : .15); p.ret(0, -my * .12, W - mx * 2 + 14 * (1 - m), H - my * 2 + 14 * (1 - m)); p.u.uBorda.value = 6 * m
    if (ret) { p.esc = H * .74; p.foco.y = H * .06 } else { p.cobrir(W, H); p.esc *= 1.03; p.foco.y = 0 }
    const vai = suave(u, .56, .98), jan = .1735
    if (this.escolher([this.v])) {
      const q = this.v, w = W - mx * 2 + 14 * (1 - m), h = H - my * 2 + 14 * (1 - m); q.ret(0, -my * .12, w, h); q.u.uBorda.value = 6 * m; q.esc = ret ? H * .74 : Math.max(H, W * 9 / 16) * 1.03; q.camadas[0].h = (H + 14) / q.esc; this.p3.medida(W + 14, H + 14, vivo.dpr)
      const cam = this.p3.cam, a = c ? 0 : suave(u, .54, 1.04), perto = c ? 0 : suave(u, -.4, .56), lado = c ? 0 : Math.sin(suave(u, -.4, .66) * Math.PI) * -3.4 + vivo.px * .9; cam.fov = mix(ret ? 52 : 36, ret ? 40 : 34, a)
      const z = mix(mix(63, 51, perto), 10.4, a) - (c ? 0 : 1.2 * Math.max(0, u - 1.04)), y = mix(mix(15.5, 12.2, perto) + vivo.py * -.5 * (c ? 0 : 1), 15.2, a); cam.position.set(lado * (1 - a), y, z); cam.lookAt(0, mix(ret ? 9.5 : 10.4, 15.2, Math.min(1, a * 1.25)), 0); cam.updateProjectionMatrix()
      const l = q.camadas[0]; l.hachura = lim(.55 + suave(u, 0, .4) * .5); const tt = q.camadas[1]; tt.risca = sair(faixa(u, -.30, .16)); tt.op = u > 1 ? 0 : 1 - suave(u, .52, .64); q.cam.z = c ? 0 : .10 * perto + .8 * a; q.cam.x = lado * .01
      q.u.uFaixa.value = suave(u, .02, .62); q.u.uP.value = suave(u, .1, .6); q.u.uRaio.value = c ? 0 : Math.max(0, 1 - Math.abs((vivo.tempo % 9.1) - 5) * 2.4) * (1 - vai); this.p3.u.uLig.value = suave(u, .1, .5); this.fuga.x = 0; this.fuga.y = H * .12; return
    }
    p.cam.z = z; p.cam.x = (c ? 0 : (Math.sin(suave(u, -.4, .62) * Math.PI) * -.09 + vivo.px * .022)) * (1 - vai); p.cam.y = mix((c ? 0 : -.06 + .10 * suave(u, -.2, .5) + vivo.py * .010), jan * 1.9, vai)
    p.foco.y *= 1 - vai
    const t = p.camadas; t[3].risca = sair(faixa(u, -.30, .16)); t[3].op = u > 1 ? 0 : 1 - suave(u, .50, .66); for (let i = 0; i < 7; i++) if (i !== 3) t[i].hachura = lim(.55 + suave(u, 0, .4) * .5)
    p.u.uFaixa.value = suave(u, .02, .62); p.u.uP.value = suave(u, .1, .6); p.u.uRaio.value = c ? 0 : Math.max(0, 1 - Math.abs((vivo.tempo % 9.1) - 5) * 2.4) * (1 - vai)
    this.fuga.x = 0; this.fuga.y = H * .12
  }
  ganchos() {
    if (!this.falhou && this.p3.pronta) { const a = this.p3.projectar(new T.Vector3(0, 15.17, 1.75)), b = this.p3.projectar(new T.Vector3(.52, 16.545, 1.75)), W = this.W + 14, H = this.H + 14; return { foco: [(a[0] - .5) * W, (a[1] - .5) * H] as [number, number], arco: [(b[0] - a[0]) * W, (b[1] - a[1]) * H] as [number, number], alvo: [0, 0, 1, 1] as [number, number, number, number] } }
    const j = this.p.ponto(2, [.5, .6503]); const k = escalaCamada(1.9, this.p.cam.z) * this.p.esc; return { foco: [j.x, j.y] as [number, number], arco: [.0185 * k, .049 * k] as [number, number], alvo: [0, 0, 1, 1] as [number, number, number, number] } }
}

const FLOCOS = `for(int i=0;i<4;i++){float k=float(i),e=mix(92.,250.,k/3.);vec2 g=vP+vec2(uTempo*(9.+k*8.)+sin(uTempo*.5+k)*14.,uTempo*(20.+k*17.)+uP*(180.+k*190.));vec2 id=floor(g/e),f=fract(g/e)-.5;vec2 r=h22(id+k*31.)-.5;vec2 o=f-r*.72;float s=(.010+.017*h21(id+k*7.))*(1.+k*.18);float d=length(o);float a=smoothstep(s,s-.007,d);float b=smoothstep(s+.010,s+.004,d);if(h21(id*1.7+k)>.42){col=mix(col,TINTA,b*.62);col=mix(col,PAPEL,a);cob=max(cob,max(a,b*.62));}}`
// 02 — ANTES DA MÁSCARA. Cinco quadros assimétricos; neve nas calhas.
const FIG = ['mem-casa', 'mem-livro', 'mem-vela', 'mem-medalhao', 'mem-estrada'] as const
export class Memorias extends Cena {
  papel: [number, number, number] = [.953, .938, .893]
  qs = FIG.map((img, i) => this.q({ ordem: 2, borda: 3.6, camadas: [{ img, d: 1, h: 1, temVerde: i === 1 || i === 3 }], fundo: i === 0 || i === 4 ? `col=mix(col,tinta,hac(vP,.62*smoothstep(-.05,.5,q.y),9.,.12));` : '', frente: i === 2 ? `{vec2 z=(q*uX[0].z+uX[0].xy)/uG[0]-vec2(.0378,.1438);z.x*=uG[0].x;float f=.13+.018*sin(uTempo*7.)+.012*sin(uTempo*11.3);float d=length(z*vec2(1.,.8));col=mix(col,papel,ret(vP,.55*smoothstep(f*2.1,f*.8,d),7.,.6)*step(.05,d));}` : i === 0 ? `{float y=q.y-.02;vec2 s=vec2(q.x-.17+sin(y*13.-uTempo*.9)*.012*(1.+y*6.),y-.2);float fu=smoothstep(.022+.05*s.y,.012+.05*s.y,abs(s.x))*step(0.,s.y)*step(s.y,.26);col=mix(col,papel,fu);col=mix(col,tinta,fu*step(.6,vn(s*vec2(120.,34.)-vec2(0.,uTempo))));}` : '' }))
  neve = this.q({ ordem: 9, transparente: true, frente: FLOCOS })
  rs: [number, number, number, number, number][] = []; alt = 1
  compor() {
    const { W, H, ret } = this
    // x, y (de cima), largura, altura, inclinação — em fracções de W × H
    this.rs = ret ? [[.05, .055, .90, .44, 0], [.05, .60, .52, .42, .03], [.61, .60, .34, .56, -.03], [.05, 1.24, .90, .32, 0], [.0, 1.66, 1.0, .46, 0]]
      : [[.035, .055, .395, .50, .0], [.445, .055, .175, .60, .012], [.640, .055, .075, .60, -.012], [.735, .315, .230, .34, 0], [.215, .695, .750, .25, 0]]
    this.alt = ret ? 2.16 : 1
    this.rs.forEach(([x, y, w, h, inc], i) => { const q = this.qs[i], pw = w * W, ph = h * H; q.ret((x + w / 2 - .5) * W, (.5 - y - h / 2) * H, pw, ph, inc * W); if (!ret && i === 0) q.cantos(-pw / 2, -ph / 2, pw / 2 - W * .018, -ph / 2 + H * .015, pw / 2, ph / 2, -pw / 2, ph / 2); if (!ret && i === 4) q.cantos(-pw / 2, -ph / 2, pw / 2, -ph / 2, pw / 2, ph / 2, -pw / 2 + W * .02, ph / 2 - H * .02); const a = q.camadas[0].chapa?.asp ?? [1.6, .909, .457, 1.316, 2.11][i]; q.esc = Math.max(ph, (pw + Math.abs(inc) * W * 2) / a) * 1.09 })
    this.neve.ret(0, 0, W * 1.1, H * 1.1)
  }
  mover(u: number) {
    const { H, ret } = this, c = vivo.calmo, e = suave(u, -.95, -.02), q0 = this.qs[0], ampl = c ? 1 : mix(ret ? 1.12 : 2.5, 1, e)
    const fx = c ? 0 : mix(q0.position.x, 0, e), desce = ret ? suave(u, .06, .98) * (this.alt - 1) * H : 0, fy = c && !ret ? 0 : mix(q0.position.y, 0, c ? 1 : e) - desce
    this.cena.scale.setScalar(ampl); this.cena.position.set(-fx * ampl, -fy * ampl, 0)
    const ini = ret ? [-1, .02, .10, .34, .58] : [-1, .04, .16, .30, .46]
    this.qs.forEach((q, i) => { const a = i ? faixa(u, ini[i], ini[i] + .13) : 1; q.u.uTraca.value = i ? sair(faixa(u, ini[i] - .03, ini[i] + .09)) : 1; q.u.uRevela.value = i ? sair(faixa(u, ini[i] + .02, ini[i] + .16)) : 1; q.visible = i === 0 || u > ini[i] - .04; const k = q.camadas[0]; k.hachura = i ? suave(u, ini[i] + .06, ini[i] + .22) : 1; q.cam.x = c ? 0 : (vivo.px * .014 + (u - .5) * [.03, -.02, .0, .025, .05][i]); q.cam.y = c ? 0 : vivo.py * .008 + (i === 1 ? (a - .5) * .03 : 0) })
    this.neve.position.set(fx, fy, 0); this.neve.scale.setScalar(1 / ampl); this.neve.u.uP.value = c ? 0 : u
  }
  ganchos() { const [x, y, w, h] = this.rs[4]; const cy = this.ret ? -.1 * this.H : (.5 - y - h * .5) * this.H; return { foco: [(x + w * .52 - .5) * this.W, cy] as [number, number], arco: [1, 1] as [number, number], alvo: [0, 0, 1, 1] as [number, number, number, number] } }
}
