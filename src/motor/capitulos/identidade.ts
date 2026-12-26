import * as T from 'three'
import { Cena } from '../cena'
import { suave, faixa, mix, sair, lim } from '../roteiro'
import { vivo } from '../estado'
// 05 — A MÁSCARA. Estudo de materiais; o papel vira tinta a meio da leitura.
export class Mascara extends Cena {
  massa = this.q({ ordem: 1, uni: { uM: { value: 0 } }, transparente: true, frente: `float n=fbm(vP*.007)*.16+vn(vP*.05)*.035;float f=(uC[1].x-vP.x)/(uC[1].x-uC[0].x)+(vP.y/(uC[2].y-uC[0].y))*.22-n;float d=uM*1.35-.2-f;cob=smoothstep(-.004,.004,d);col=tinta;float h=hac(vP,.75*smoothstep(.0,-.16,d),9.,.82)*step(d,0.)*step(.01,uM);cob=max(cob,h);` })
  sombra = this.q({ ordem: 2, transparente: true, frente: `float e=length(q*vec2(1.06,.9));float a=smoothstep(.62,.40,e+.10*(fbm(q*7.)-.5));cob=hac(vP,a*.62*uP,10.,.82);col=mix(tinta,uVerde,.0);` })
  mascara = this.q({ ordem: 3, transparente: true, camadas: [{ img: 'mascara', d: 1, h: 1, temVerde: false }] })
  det = (['mascara-olho', 'mascara-boca', 'mascara-perfil', 'manopla'] as const).map((img, i) => this.q({ ordem: 4, borda: 3.2, camadas: [{ img, d: 1, h: 1, temVerde: false }], fundo: i === 0 || i === 3 ? 'col=uVerde;col=mix(col,ESMERALDA,ret(vP,.45-q.y*.5,8.,.4));' : i === 2 ? 'col=tinta;' : '' }))
  m = { x: 0, y: 0, h: 1 }
  compor() {
    const { W, H, ret } = this; this.massa.ret(0, 0, W, H); const h = ret ? Math.min(H * .50, W * .98) : H * .88; this.m = ret ? { x: 0, y: H * .13, h } : { x: W * .145, y: H * .0, h }
    this.mascara.ret(this.m.x, this.m.y, h * .9, h); this.sombra.ret(this.m.x + h * .05, this.m.y - h * .02, h * 1.4, h * 1.3); this.sombra.esc = h
    const R = ret ? [[.05, .665, .53, .115, .02], [.62, .665, .33, .16, -.0], [.62, .835, .33, .12, 0], [2, .5, .1, .1, 0]] : [[.045, .605, .245, .175, .012], [.045, .80, .115, .15, 0], [.172, .80, .118, .15, 0], [.845, .55, .115, .34, -.010]]
    R.forEach(([x, y, w, a, inc], i) => { const q = this.det[i], pw = w * W, ph = a * H; q.ret((x + w / 2 - .5) * W, (.5 - y - a / 2) * H, pw, ph, inc * W); const asp = [1.875, 1, .8, .75][i]; q.esc = Math.max(ph, (pw + 2 * Math.abs(inc) * W) / asp) * [1.05, 1.05, 1.25, 1.12][i] })
  }
  mover(u: number) {
    const c = vivo.calmo, k = this.mascara.camadas[0], e = c ? 1 : faixa(u, -.62, .10); this.mascara.u.uRevela.value = sair(faixa(u, -.7, -.12)); k.cheio = suave(u, -.35, .12); k.risca = sair(e); k.hachura = suave(u, -.10, .34)
    this.mascara.cam.z = c ? 0 : .04 * suave(u, 0, 1); this.mascara.position.x = this.m.x - vivo.px * 5; this.mascara.position.y = this.m.y + vivo.py * 3; this.mascara.esc = this.m.h; this.sombra.u.uP.value = suave(u, .05, .42)
    this.massa.u.uM.value = c ? (u > .5 ? .62 : 0) : (this.ret ? .85 : .60) * suave(u, .42, .74)
    const ini = [.14, .24, .33, .44]; this.det.forEach((q, i) => { q.u.uTraca.value = sair(faixa(u, ini[i] - .05, ini[i] + .08)); q.u.uRevela.value = sair(faixa(u, ini[i], ini[i] + .13)); q.visible = u > ini[i] - .05; q.cam.x = c ? 0 : (u - .6) * .05 + vivo.px * .01 })
  }
}
// 06 — CIÊNCIA E MAGIA. A divisória da página é a interface.
export class Dualidade extends Cena {
  p = this.q({ ordem: 1, camadas: [{ img: 'dual-ciencia', d: 1, h: 1.06 }, { img: 'dual-magia', d: 1, h: 1.06, op: 0 }], uni: { uDiv: { value: 0 }, uConv: { value: 0 }, uGiro: { value: 0 } }, frente: `{
   vec2 cC=vec2(-.053,0.),cM=vec2(.053,0.);float r=length(q);float an=atan(q.y,q.x);
   vec2 qa=q;qa=rot(uGiro*smoothstep(.62,.0,r)*1.2)*qa;vec2 qb=rot(-uGiro*smoothstep(.62,.0,r)*.9)*q;
   vec2 la=(qa*uX[0].z+uX[0].xy-cC*uConv*1.0)/uG[0],lb=(qb*uX[1].z+uX[1].xy+cM*uConv)/uG[1];
   vec4 A=texture(uT[0],la+.5),B=texture(uT[1],lb+.5);A*=step(abs(la.y),.499)*step(abs(la.x),.499);if(abs(lb.y)>.499||abs(lb.x)>.499)B=vec4(1.,0.,0.,1.);
   vec3 ca=mix(mix(papel,uVerde,nit(A.g)),tinta,max(nit(A.r),nit(A.b)*.55));vec3 cb=mix(mix(papel,mix(uVerde,ARCANO,.35),nit(B.g)),tinta,nit(B.r));
   float lin=q.x+q.y*.42-uDiv;float on=(fbm(q*5.+uTempo*.05)-.5)*.10*(.35+uConv)+sin(q.y*19.+uTempo*.6)*.006;
   float s1=lin+on*step(0.,lin+.2);
   // convergência: anéis e gomos alternam as duas linguagens → ornamento
   float gomo=sin(an*9.+sin(r*22.)*.55*uConv+uGiro*2.);float anel=sin(r*38.-1.2);float s2=(r<.315?gomo*.05:anel*gomo*.05+lin*.8*smoothstep(.45,.95,r));
   float s=mix(s1,s2,smoothstep(.0,1.,uConv));
   col=mix(ca,cb,smoothstep(-.0012,.0012,s));float bw=mix(.0055,.0022,uConv);col=mix(col,tinta,smoothstep(bw+.001,bw,abs(s)));
   float fio=smoothstep(.0022,.0008,abs(s-mix(.0105,.0,uConv)));col=mix(col,papel,fio*(1.-uConv));
   col=mix(col,ARCANO,smoothstep(.0045,.0015,abs(s+.0))*uConv*step(.5,vn(vec2(an*5.,r*20.-uTempo))));}` })
  compor() { this.p.ret(0, 0, this.W + 4, this.H + 4); if (this.ret) this.p.esc = this.H * .60; else { this.p.cobrir(this.W, this.H); this.p.esc *= 1.0 } }
  mover(u: number) {
    const c = vivo.calmo, conv = suave(u, .42, .90), lar = this.W / this.p.esc / 2
    this.p.u.uConv.value = conv; this.p.u.uGiro.value = c ? 0 : conv * 1.5 + Math.max(0, u - 1) * .6; const entra = suave(u, -.7, .05); this.p.u.uDiv.value = lim(vivo.divisao, -1, 1) * lar * .82 * (1 - conv) + (1 - entra) * .02 + (c ? 0 : Math.sin(vivo.tempo * .4) * .006)
    this.p.camadas[1].op = 1; this.p.camadas[0].op = 1; if (this.ret) this.p.esc = this.H * mix(.60, .50, conv); this.p.cam.z = c ? 0 : .05 * Math.sin(suave(u, 0, 1) * Math.PI)
  }
}
// 07 — O SOBERANO. A planta levanta-se em salão; a câmara atravessa os tramos.
const VAOS = [1.42, 2.25, 3.25, 4.35], S = 2.66
export class Soberano extends Cena {
  papel: [number, number, number] = [.043, .047, .039]
  p = this.q({
    ordem: 1, camadas: [
      { img: 'salao-fundo', d: 5.4, h: .70, y: .022, temVerde: false },
      { img: 'doom-sentado', d: 5.34, h: .152, y: -.008 },
      { img: 'salao-vao', d: VAOS[3], h: S / VAOS[3], temVerde: false }, { img: 'estandarte', d: 3.8, h: .44, x: .285, y: .13, par: true, onda: .05 },
      { img: 'salao-vao', d: VAOS[2], h: S / VAOS[2], temVerde: false }, { img: 'estandarte', d: 2.75, h: .60, x: .40, y: .18, par: true, onda: .05 },
      { img: 'salao-vao', d: VAOS[1], h: S / VAOS[1], temVerde: false }, { img: 'estandarte', d: 1.85, h: .88, x: .60, y: .27, par: true, onda: .05 },
      { img: 'salao-vao', d: VAOS[0], h: S / VAOS[0], temVerde: false },
    ],
    uni: { uZ: { value: 0 }, uLuz: { value: 0 }, uObra: { value: 1 } },
    // chão em perspectiva central: ladrilhos calculados, luz recortada das janelas
    fundo: `{col=mix(papel,tinta,uObra);float y=-q.y;if(y>.004){float Z=${(S / 2).toFixed(3)}/y;float X=q.x*Z;float zz=Z+uZ;
      vec2 t=vec2(X*1.15,zz*1.7);vec2 f=abs(fract(t)-.5);float fw=clamp(Z*.012,.004,.22);float li=max(smoothstep(.5-fw,.5,f.x),smoothstep(.5-fw,.5,f.y));
      float ch=step(.5,fract((floor(t.x)+floor(t.y))*.5));float lz=0.;for(int i=0;i<3;i++){float cx=(float(i)-1.)*.46;float zc=zz-3.6;float w=.13+.02*zc;lz=max(lz,step(abs(X-cx-(X*0.+cx*zc*-.18)),w)*step(.0,zz-1.2)*step(zz,5.2)*step(.10,fract(zz*2.2)));}
      vec3 cl=mix(papel,tinta,max(li,ch*hac(vP,.45,8.,.1)));vec3 es=mix(tinta,papel,li*.55*(1.-smoothstep(3.,6.,Z))+ch*hac(vP,.10,8.,.1)*.6);
      col=mix(cl,mix(es,cl,lz*uLuz),uObra);if(Z>5.4-uZ+.6)col=tinta;}}`,
    // feixes de luz e pó, só onde a luz passa
    frente: `{vec2 z=q-uFoco/uEsc*0.;float k=5.4/max(.4,5.4-uZ);for(int i=0;i<3;i++){float cx=(float(i)-1.)*.150*k;vec2 o=vec2(cx,.15*k);vec2 d=z-o;float a=(d.x-d.y*-.32*(float(i)-1.)*-.6);float w=(.030*k)*(1.+max(-d.y,0.)*1.4/k);float b=step(abs(a),w)*step(d.y,0.)*step(-.46*k,d.y);
      float lu=dot(col,vec3(.33));col=mix(col,papel,b*uLuz*ret(vP,.20*step(lu,.35)*(1.-(-d.y)/(.46*k)),6.,.4));
      vec2 g=vP+vec2(uTempo*6.,-uTempo*9.)+float(i)*77.;vec2 id=floor(g/38.),f=fract(g/38.)-.5;vec2 r=h22(id)-.5;float s=length(f-r*.7);col=mix(col,papel,b*uLuz*step(.62,h21(id+3.))*smoothstep(.055,.03,s)*(.5+.5*sin(uTempo+id.x)));}}`,
  })
  compor() { if (this.ret) this.p.esc = this.H * .86; else this.p.cobrir(this.W, this.H); this.p.ret(0, 0, this.W + 4, this.H + 4) }
  zoom(u: number) { return 4.42 * suave(u, .10, .80) + .20 * Math.max(0, u - 1) }
  mover(u: number) {
    const c = vivo.calmo, z = c ? 3.6 : this.zoom(u), k = this.p.camadas, obra = suave(u, -.12, .16), risca = c ? 1 : sair(faixa(u, -.9, -.05))
    this.p.cam.z = z; this.p.cam.x = c ? 0 : vivo.px * .03 + Math.sin(suave(u, .1, .8) * Math.PI) * .10; this.p.cam.y = c ? 0 : vivo.py * .015 + .14 * suave(u, .55, .85) ; this.p.u.uZ.value = z; this.p.u.uLuz.value = suave(u, .10, .30); this.p.u.uObra.value = suave(u, -.15, .10)
    k.forEach((l, i) => { l.cheio = obra; l.hachura = suave(u, -.2, .14); l.risca = risca; if (i % 2 && i > 1) { l.verde = suave(u, -.05, .16); l.risca = sair(faixa(u, -.1, .14)) } })
    this.p.foco.y = this.ret ? 0 : -this.H * .0; this.fuga.x = 0; this.fuga.y = this.H * .02
  }
}
export { T }
