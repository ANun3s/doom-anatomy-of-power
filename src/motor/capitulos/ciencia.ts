import * as T from 'three'
import { Cena } from '../cena'
import { COMUM } from '../glsl'
import { estilhacar } from '../estilhacos'
import { suave, faixa, mix, sair, lim } from '../roteiro'
import { vivo } from '../estado'
import type { Prelo } from '../prelo'
import dados from '../../data/chapas.json'
import { Palco } from '../../three/palco'
import { CENAS3D } from '../../three/environments/cenas3d'
const v2 = (p: number[]) => `vec2(${(p[0] - .5).toFixed(4)},${(p[1] - .5).toFixed(4)})`
const B = dados['lab-bobinas'].p, M = dados['lab-mesa'].p, F = dados['lab-fundo'].p
const PONT = (c: number[], r: number, k: number) => `{vec2 z=(l-${v2(c)})*uG[I];float a=2.2-uP*2.6*(.55+.45*vn(vec2(uTempo*${(1.1 + k * .37).toFixed(2)}+${k}.,${k}.)))+sin(uTempo*${(17 + k * 3).toFixed(1)})*.05*uP;vec2 d=vec2(cos(a),sin(a));float s=dot(z,d);float w=abs(dot(z,vec2(-d.y,d.x)));float r=${r.toFixed(4)};float n=step(-r*.15,s)*step(s,r*.72)*smoothstep(r*.085,r*.05,w+s*.05);col=mix(col,mix(tinta,SANGUE,step(.92,uP)),n*uLig);}`
const cam = (i: number) => [
  { img: 'lab-fundo', d: 3, h: 1.14, y: .02, glsl: `{vec2 z=(l-${v2(F.nucleo)})*uG[0];float r=length(z),an=fract(atan(z.y,z.x)/6.2832-uTempo*.11);float an2=fract(-atan(z.y,z.x)/6.2832-uTempo*.07);float e=smoothstep(.0055,.003,abs(r-.236))*step(an,.16)+smoothstep(.005,.003,abs(r-.146))*step(an2,.3);col=mix(col,ARCANO,e*uLig);
   for(int k=0;k<4;k++){float y=fract(uTempo*.13+float(k)*.27);vec2 c=l*uG[0]-vec2(${i === 1 ? '-.0' : '0.'}+(k<2?-1.:1.)*(.392+float(k%2)*.031),mix(-.40,.48,y));col=mix(col,uVerde,smoothstep(.012,.008,abs(c.x))*smoothstep(.09,.08,abs(c.y))*uLig);}}` },
  { img: 'lab-bobinas', d: 1.62, h: 1.10, y: -.04, temVerde: false, glsl: (PONT(B.m1, .062, 1) + PONT(B.m2, .074, 2)).replace(/\[I\]/g, '[1]') + `if(uArco>.01){vec2 a=${v2(B.b1)}*uG[1],b=${v2(B.b2)}*uG[1],z=l*uG[1];float t=clamp((z.x-a.x)/(b.x-a.x),0.,1.);float en=t*(1.-t)*4.;for(int k=0;k<3;k++){float s=float(k)*9.;float y=mix(a.y,b.y,t)+en*((fbm(vec2(t*7.+s,uTempo*1.6+s))-.5)*.34+(vn(vec2(t*46.+s,uTempo*5.))-.5)*.045);float d=abs(z.y-y);float w=(.0042-float(k)*.0011)*(.6+.8*vn(vec2(t*20.,uTempo*2.+s)));float on=step(a.x,z.x)*step(z.x,b.x)*step(vn(vec2(t*5.+s,uTempo*.8)),uArco*1.1);col=mix(col,tinta,on*smoothstep(w*2.6,w*2.,d));col=mix(col,ARCANO,on*smoothstep(w*1.25,w*.8,d));}}` },
  { img: 'lab-mesa', d: 1, h: .74, y: -.17, glsl: PONT(M.m3, .092, 3).replace(/\[I\]/g, '[2]') + `if(l.y<-.262&&l.y<0.)col=mix(col,tinta,.96);` },
]
// arco voltaico entre as esferas das bobinas, malha do projecto e órbitas do núcleo, ancorados na cena 3D
const ARCO = `{vec2 g=abs(fract(q*18.)-.5);vec2 G=abs(fract(q*3.6)-.5);float w=fwidth(q.x)*18.;col=mix(col,uVerde,(1.-uP)*step(.5,dot(col,vec3(.33)))*max(smoothstep(.5-w,.5,max(g.x,g.y))*.55,smoothstep(.5-w*.4,.5,max(G.x,G.y))));
 vec2 z=l*uG[0];{vec2 c=z-(uN.xy-.5)*uG[0];float r=length(c)/uN.z,an=fract(atan(c.y,c.x)/6.2832-uTempo*.11),an2=fract(-atan(c.y,c.x)/6.2832-uTempo*.07);float e=smoothstep(.022,.012,abs(r-1.06))*step(an,.16)+smoothstep(.020,.012,abs(r-.62))*step(an2,.3);col=mix(col,ARCANO,min(1.,e)*uLig*smoothstep(-.30,-.12,c.y/uN.z)*(1.-uArco*.3));}
 if(uArco>.01){vec2 a=(uA.xy-.5)*uG[0],b=(uA.zw-.5)*uG[0];float t=clamp((z.x-a.x)/(b.x-a.x),0.,1.);float en=t*(1.-t)*4.;for(int k=0;k<3;k++){float s=float(k)*9.;float y=mix(a.y,b.y,t)+en*((fbm(vec2(t*7.+s,uTempo*1.6+s))-.5)*.30+(vn(vec2(t*46.+s,uTempo*5.))-.5)*.045);float d=abs(z.y-y);float w2=(.0042-float(k)*.0011)*(.6+.8*vn(vec2(t*20.,uTempo*2.+s)));float on=step(a.x,z.x)*step(z.x,b.x)*step(vn(vec2(t*5.+s,uTempo*.8)),uArco*1.1);col=mix(col,tinta,on*smoothstep(w2*2.6,w2*2.,d));col=mix(col,ARCANO,on*smoothstep(w2*1.25,w2*.8,d));}}}`
// 03 — O PREÇO DO CONHECIMENTO. Folha técnica → laboratório; três quadros que se apertam.
export class Experimento extends Cena {
  uni = { uLig: { value: 0 }, uArco: { value: 0 } }
  qs = [0, 1, 2].map((i) => this.q({ ordem: 2, borda: 4, camadas: cam(i), uni: this.uni, fundo: `{vec2 g=abs(fract(q*18.)-.5);vec2 G=abs(fract(q*3.6)-.5);float w=fwidth(q.x)*18.;col=mix(col,uVerde,(1.-uP)*max(smoothstep(.5-w,.5,max(g.x,g.y))*.55,smoothstep(.5-w*.4,.5,max(G.x,G.y))));}` }))
  // o laboratório modelado: uma única sala vista por três janelas
  p3 = new Palco(CENAS3D.laboratorio); u3 = { ...this.uni, uA: { value: new T.Vector4() }, uN: { value: new T.Vector4() } }
  vs = [0, 1, 2].map(() => this.q({ ordem: 2, borda: 4, camadas: [{ img: this.p3, d: 1e6, h: 1, glsl: ARCO }], uni: this.u3 }))
  constructor() { super(); this.palcos = [this.p3]; this.reservas = [...this.qs]; this.p3.vivo = true }
  compor() { }
  extraLinhas = 0
  mover(u: number) {
    const viva = this.escolher(this.vs), { W, H, ret } = this, qs = viva ? this.vs : this.qs, c = vivo.calmo, t = suave(u, .05, .9), g = mix(ret ? H * .016 : W * .020, 2, suave(u, .15, .95)), m = mix(ret ? W * .05 : W * .035, 0, suave(u, .5, 1)), mv = mix(ret ? H * .03 : H * .055, 0, suave(u, .5, 1))
    const lig = faixa(u, .30, .52), cheio = suave(u, .14, .50), risca = c ? 1 : sair(faixa(u, -.75, .16)), hac = suave(u, .22, .85)
    this.uni.uLig.value = lig; this.uni.uArco.value = suave(u, .55, .95)
    if (ret) { const hs = [.36, .33, .31], y0 = H / 2 - mv; let y = y0; qs.forEach((q, i) => { const h = hs[i] * (H - 2 * mv) - (i ? g : 0) + (i === 2 ? 0 : 0); const cy = y - h / 2; q.ret(0, cy, W - 2 * m, h); const s = H * .012; q.cantos(-W / 2 + m, -h / 2 + (i < 2 ? s : 0), W / 2 - m, -h / 2 - (i < 2 ? s : 0), W / 2 - m, h / 2 - (i ? s : 0), -W / 2 + m, h / 2 + (i ? s : 0)); y -= h + g; q.esc = H * [.62, .60, .66][i]; q.foco.x = [0, W * .62, -W * .22][i] * (1 - .12 * t); q.foco.y = [-H * .02, -H * .05, H * .20][i] }) }
    else { const xs = [-.5, -.165, .185, .5].map((v) => v * (W - 2 * m)), h = H - 2 * mv, inc = W * .022; qs.forEach((q, i) => { const a = xs[i] + (i ? g / 2 : 0), b = xs[i + 1] - (i < 2 ? g / 2 : 0), cx = (a + b) / 2, hw = (b - a) / 2; q.ret(cx, 0, b - a, h); const l = i ? (i === 1 ? inc : -inc) : 0, r = i < 2 ? (i === 0 ? inc : -inc) : 0; q.cantos(-hw - l, -h / 2, hw - r, -h / 2, hw + r, h / 2, -hw + l, h / 2); q.cobrir(W, H); q.esc *= 1.03; q.foco.x = -cx; q.foco.y = 0 }) }
    qs.forEach((q, i) => { q.u.uP.value = t; q.u.uBorda.value = 4.5; q.u.uTraca.value = c ? 1 : sair(faixa(u, -.9 + i * .1, -.4 + i * .12)); q.cam.x = c ? 0 : mix(-.10, .10, suave(u, -.4, 1)) + vivo.px * .02; q.cam.y = c ? 0 : vivo.py * .008; q.cam.z = c ? 0 : .16 * suave(u, .3, 1) + (u > 1 ? (u - 1) * .5 : 0)
      q.camadas.forEach((k, j) => { const at = j * .08; k.risca = lim(risca * 1.1 - at + .0); k.cheio = lim(cheio * 1.2 - at); k.hachura = lim(hac * 1.2 - at); k.verde = lig }) ; q.u.uTom.value = this.extraLinhas; (q.u.uMis.value as T.Vector2).set(.9 + t * 1.1 + this.extraLinhas * 3, -.6) })
    if (viva) {
      const E = Math.max(...qs.map((q) => q.esc)), p = this.p3, cam = p.cam, T0 = vivo.tempo; p.medida(E * 16 / 9, E, vivo.dpr); cam.fov = 36; cam.position.set(c ? 0 : mix(-1.5, 1.2, suave(u, -.4, 1)) + vivo.px * .22, 3.35 - (c ? 0 : vivo.py * .10), 13.2 - (c ? 0 : 1.7 * suave(u, .3, 1) + (u > 1 ? (u - 1) * 1.2 : 0))); cam.lookAt(0, 3.65, 0); cam.updateProjectionMatrix()
      p.u.uLig.value = lig; const N = p.nos; if (N.rotor && !c) { N.rotor.rotation.z = -T0 * .34 * lig; N.anel.rotation.z = T0 * .22 * lig; for (let k = 1; k < 4; k++) N['ponteiro' + k].rotation.z = 2.2 - Math.PI / 2 - t * 2.6 * (.55 + .30 * Math.sin(T0 * (1.1 + k * .37) + k * 2) * Math.sin(T0 * .7 + k)) + Math.sin(T0 * (17 + k * 3)) * .04 * t }
      const a = p.projectar(V3.set(-6.7, 6.61, -1.6)), b = p.projectar(V3.set(6.7, 6.61, -1.6)), n = p.projectar(V3.set(0, 4.4, -7)), n2 = p.projectar(V3.set(0, 7.9, -7)); (this.u3.uA.value as T.Vector4).set(a[0], a[1], b[0], b[1]); (this.u3.uN.value as T.Vector4).set(n[0], n[1], n2[1] - n[1], 0)
      qs.forEach((q) => { const k = q.camadas[0]; k.risca = risca; k.cheio = cheio; k.hachura = hac; k.verde = lig; q.cam.x = q.cam.y = q.cam.z = 0 })
    }
    this.fuga.y = -H * .01
  }
}

const V3 = new T.Vector3()
const VF = /* glsl */ `out vec2 vU;out vec3 vN,vQ;in vec2 aU;void main(){vU=aU;vN=normalize(mat3(modelMatrix)*normal);vQ=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const FF = /* glsl */ `${COMUM}
in vec2 vU;in vec3 vN,vQ;out vec4 o;uniform sampler2D A;uniform vec2 res;uniform float uRacha,uVaz,uLinhas,uTempo,uSang,uClaro;uniform vec4 uAr[12];uniform int uNa;
void main(){vec3 n=normalize(vN);vec3 c;vec2 px=(vU-.5)*res;
 if(abs(vQ.z)<.01||vQ.z>-.01){c=texture(A,vU).rgb;
  // o laboratório multiplica-se em linhas radiais
  float an=atan(px.y,px.x)*31.;float r=length(px)/length(res);float h=h21(vec2(floor(an),2.));float l=step(1.-uLinhas*.8,h)*smoothstep(.06+.3*h21(vec2(floor(an),5.)),.5,r)*smoothstep(.5,.2,abs(fract(an)-.5));c=mix(c,TINTA,l);
  float d=1e4;for(int i=0;i<uNa;i++){vec4 e=uAr[i];vec2 p=px-e.xy,b=e.zw-e.xy;d=min(d,length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.)));}
  d+=(vn(px*.06)-.5)*5.;float fr=smoothstep(r-.02,r+.10,uRacha*.78);float w=fr*(2.+7.*uRacha)*(.4+1.1*vn(px*.018));
  float k=smoothstep(w+1.,w-1.,d)*step(.01,fr);c=mix(c,TINTA,k);float iv=smoothstep(w*.55,w*.55-1.6,d)*smoothstep(.3,.8,uVaz)*step(2.,w);c=mix(c,mix(VERDE,SANGUE,uSang),iv);
  float s=clamp(.62-dot(n,normalize(vec3(-.4,.55,.75))),0.,1.);c=mix(c,TINTA,hac(px,s*1.5,8.,.7));}
 else{float s=dot(n,normalize(vec3(-.5,.7,.2)));c=mix(PAPEL*.93,TINTA,step(s,0.)*.0+hac(vec2(vQ.z*2.,vQ.x+vQ.y),.35+.4*step(s,0.),6.,0.));}
 c=mix(c,PAPEL,uClaro);o=vec4(c,1.);}`
// 04 — RUPTURA. Uma única quebra coordenada: a página do laboratório vira geometria.
export class Ruptura extends Cena {
  rt: T.WebGLRenderTarget | null = null; cacos: { m: T.Mesh<T.BufferGeometry, T.ShaderMaterial>; c: [number, number]; s: number[] }[] = []; grupo = new T.Group()
  uni = { A: { value: null as T.Texture | null }, res: { value: new T.Vector2() }, uRacha: { value: 0 }, uVaz: { value: 0 }, uLinhas: { value: 0 }, uTempo: { value: 0 }, uSang: { value: 0 }, uClaro: { value: 0 } }
  fundo = this.q({ ordem: -5, uni: { uSg: { value: 0 }, uBr: { value: 0 } }, frente: `{float n=fbm(vP*.0046+uTempo*.012)*.72+vn(vP*.03)*.2+vn(vP*.11)*.08;float r=length(vP)/uEsc;col=tinta;
    float v=smoothstep(n+r*.22-.012,n+r*.22+.012,uSg*1.05);col=mix(col,SANGUE,v);col=mix(col,tinta,v*ret(vP,.42*smoothstep(.1,.9,n+r*.4),10.,.3));
    float an=atan(vP.y,vP.x)*24.;float h=h21(vec2(floor(an),7.));col=mix(col,papel,step(.72,h)*smoothstep(.10+.3*h,.9,r)*smoothstep(.5,.34,abs(fract(an)-.5))*(1.-v*.7)*step(.02,uSg));
    float w=smoothstep(n*.8+.95-r-.012,n*.8+.95-r+.012,uBr*1.9);col=mix(col,papel,w);}` })
  constructor(public lab: Experimento) { super(); this.cena.add(this.grupo) }
  extras(liga: boolean) { if (liga) this.lab.carregar() }
  get pronta() { return this.lab.pronta }
  compor() {
    const { W, H } = this; this.fundo.ret(0, 0, W * 1.02, H * 1.02); this.fundo.esc = H; this.rt?.dispose(); this.rt = new T.WebGLRenderTarget(Math.round(W * vivo.dpr), Math.round(H * vivo.dpr), { depthBuffer: false }); this.uni.A.value = this.rt.texture; this.uni.res.value.set(W, H)
    const velhos = this.cacos; for (const c of velhos) this.grupo.remove(c.m) // só se libertam depois de criar os novos: o programa mantém-se
    const E = H * .018; this.cacos = estilhacar(W / H, this.ret ? 16 : 21, 5).map(({ pol, c }, i) => {
      const p = pol.map(([x, y]) => [(x - c[0]) * H, (y - c[1]) * H]), pos: number[] = [], uv: number[] = [], nor: number[] = [], U = (q: number[]) => [(q[0] + c[0] * H) / W + .5, (q[1] + c[1] * H) / H + .5]
      for (let k = 1; k < p.length - 1; k++) for (const q of [p[0], p[k], p[k + 1]]) { pos.push(q[0], q[1], 0); uv.push(...U(q)); nor.push(0, 0, 1) }
      for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length], nx = b[1] - a[1], ny = a[0] - b[0], L = Math.hypot(nx, ny) || 1; for (const [q, z] of [[a, -.02], [a, -E], [b, -E], [a, -.02], [b, -E], [b, -.02]] as [number[], number][]) { pos.push(q[0], q[1], z); uv.push(...U(q)); nor.push(nx / L, ny / L, 0) } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
      const ar = Array.from({ length: 12 }, (_, k) => { const a = p[k % p.length], b = p[(k + 1) % p.length]; return new T.Vector4(a[0] + c[0] * H, a[1] + c[1] * H, b[0] + c[0] * H, b[1] + c[1] * H) })
      const borda = ar.slice(0, Math.min(12, p.length)).filter((e) => !(Math.abs(Math.abs(e.x) - W / 2) < 1 && Math.abs(e.x - e.z) < 1) && !(Math.abs(Math.abs(e.y) - H / 2) < 1 && Math.abs(e.y - e.w) < 1)); while (borda.length < 12) borda.push(borda[0] ?? ar[0])
      const m = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VF, fragmentShader: FF, side: T.DoubleSide, depthTest: false, transparent: true, uniforms: { ...this.uni, uAr: { value: borda }, uNa: { value: 12 } } })); m.frustumCulled = false; this.grupo.add(m)
      const h = (n: number) => { const s = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return s - Math.floor(s) }
      return { m, c: [c[0] * H, c[1] * H] as [number, number], s: [h(1), h(2), h(3), h(4), h(5)] }
    }); for (const c of velhos) c.m.geometry.dispose(); if (velhos.length) requestAnimationFrame(() => requestAnimationFrame(() => velhos.forEach((c) => c.m.material.dispose())))
  }
  mover(u: number) {
    const { H, W } = this, c = vivo.calmo, U = this.uni; U.uTempo.value = vivo.tempo; U.uLinhas.value = suave(u, .12, .42); U.uRacha.value = suave(u, .30, .56); U.uVaz.value = suave(u, .38, .54); U.uSang.value = suave(u, .68, .80); U.uClaro.value = suave(u, .90, .99)
    const abre = c ? 0 : suave(u, .52, .92), pres = suave(u, .0, .5)
    for (const k of this.cacos) { const [a, b, d, e, f] = k.s, at = lim((abre * 1.35 - a * .28) / 1.07), x = at * at * (3 - 2 * at); k.m.position.set(k.c[0] * (1 + x * (1.1 + b * .8)), k.c[1] * (1 + x * (1.1 + d * .8)) - x * H * .05, x * H * (.25 + e * 2.3)); k.m.rotation.set(x * (b - .5) * 2.4 + Math.sin(vivo.tempo * .5 + a * 6) * .03 * x, x * (d - .5) * 2.4, x * (f - .5) * 1.5); k.m.renderOrder = 10 + k.m.position.z; k.m.visible = u < .995 && !(c && u > .55) }
    this.grupo.scale.setScalar(1 + pres * .035); this.fundo.u.uSg.value = suave(u, .60, .84); this.fundo.u.uBr.value = suave(u, .84, .99); this.papel = u > .5 ? [.929, .910, .851] : [.043, .047, .039]; void W
  }
  antes(p: Prelo) { const u = vivo.u[4]; this.lab.extraLinhas = suave(u, .02, .45) * .55; const g = this.lab; p.desenhar(g, 1 + Math.min(.4, Math.max(0, u) * .5), this.rt!); g.extraLinhas = 0 }
}
