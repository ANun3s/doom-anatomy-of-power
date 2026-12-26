// Versões HD das esculturas do personagem: mesma silhueta (atelier/escultura.js), com chapas, rebordos e dobras em três níveis.
import { RUIDO } from '/atelier/nanquim.js'
import { BASE, FORMAS } from '/atelier/escultura.js'
const semRebites = (s) => s.replace(/rebites\(([a-z]),mascara\(\1\)\)/g, 'mascara($1)')
// cada peça (id) guarda a sua distância: vira um objeto separado no Blender
const UN = 'float D[9];vec2 un(vec2 a,vec2 b){int i=int(a.y),j=int(b.y);D[i]=min(D[i],a.x);D[j]=min(D[j],b.x);return a.x<b.x?a:b;}'
const HD = BASE.replace('vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}', UN)
  // olhos e boca com rebordo; testa, faces e queixo como chapas sobrepostas
  .replace('d=smax(d,-ol,.02);', `d-=.026*smoothstep(.052,.040,ol)*step(0.,p.z);d=smax(d,-ol,.012);
 float cc=q.y-.50-.10*q.x*q.x;d-=.024*smoothstep(-.006,.006,cc);d=max(d,-max(abs(cc+.012)-.0065,-(d+.02)));
 d=max(d,-max(max(abs(p.x)-.0065,-(q.y-.52)),-(d+.018)));`)
  .replace('d=smax(d,-max(bo,-g.z-.16),.02);', `d-=.024*smoothstep(.050,.038,bo)*step(0.,p.z);d=smax(d,-max(bo,-g.z-.16),.012);
 float qx=max(abs(q.x)-.30,abs(q.y+.86)-.13);d-=.020*smoothstep(.006,-.006,qx)*step(0.,p.z);
 vec3 tp=q-vec3(.70,.10,-.02);float te=max(length(tp.yz)-.15,abs(tp.x)-.075)-.012;te=max(te,-max(length(tp.yz)-.095,-tp.x+.05));te=min(te,max(length(tp.yz)-.05,abs(tp.x)-.085)-.008);d=smin(d,te,.02);`)
// tecido: dobra grande → intermédia → microdobra de compressão
const PANO = `float micro(vec3 p,float s){float a=atan(p.x,p.z);return .012*sin(a*41.+sin(p.y*6.+s)*1.6+s)+.007*sin(a*77.-p.y*5.+s*3.)+.006*sin(p.y*23.+a*9.+sin(a*13.)*2.);}`
export const formas = {
  mascara: { map: FORMAS.mascara, lim: [[-.98, -1.24, -1.04], [.98, 1.24, 1.12]], passo: .0062, partes: [1, 2] },
  sentado: { map: FORMAS.sentado.replace('+.5*sin(p.x*15.-p.y))*.06', '+.5*sin(p.x*15.-p.y)+.22*sin(p.x*31.+p.y*2.6)+.12*sin(p.x*53.-p.y*4.))*.066')
    // lâminas articuladas nos braços e pernas, vincos na túnica
    .replace('r=un(r,vec2(ar,4.));', 'vec3 eA=ct-om,eB=pu-ct;float hA=clamp(dot(q-om,eA)/dot(eA,eA),0.,1.),hB=clamp(dot(q-ct,eB)/dot(eB,eB),0.,1.);float hh=hB>.001?1.+hB:hA;float lam=pow(fract(hh*3.5),5.);ar-=.030*lam;ar+=.012*smoothstep(.06,.0,abs(fract(hh*3.5)-.03));r=un(r,vec2(ar*.85,4.));')
    .replace('r=un(r,vec2(pn*.9,4.));', 'float lp=fract((q.y+1.6)*1.9);pn-=.030*pow(lp,6.)*smoothstep(-1.45,-1.2,q.y)*smoothstep(.35,.1,q.y);float gr=abs(q.x-mix(jo,pe,clamp((jo.y-q.y)/1.8,0.,1.)).x);pn-=.020*smoothstep(.035,.015,gr)*smoothstep(-1.35,-1.2,q.y)*smoothstep(.05,-.1,q.y)*step(1.2,q.z);r=un(r,vec2(pn*.85,4.));')
    .replace('r=un(r,vec2(t,7.));', 't+=.022*sin(p.x*13.+sin(p.y*3.)*1.4)*smoothstep(1.75,.7,p.y)+.010*sin(p.x*29.+p.y*5.);r=un(r,vec2(t*.9,7.));'), lim: [[-2.7, -2.1, -1.1], [2.7, 3.55, 2.3]], passo: .0135, partes: [1, 2, 3, 4, 5, 7] },
  busto: { map: FORMAS.busto.replace('smin(om,tr,.75)+fo;', 'smin(om,tr,.75)+fo+micro(q,2.);'), lim: [[-2.75, -4.6, -1.8], [2.75, 1.55, 1.55]], passo: .014, partes: [1, 2, 3, 4, 5] },
  costas: { map: FORMAS.costas.replace('return vec2(d,3.);', 'd+=micro(k,1.)*(.3+y);return un(vec2(1e3,1.),vec2(d,3.));'), lim: [[-1.9, -2.9, -1.7], [2.4, 3.5, 1.7]], passo: .0125, partes: [3] },
  manopla: { map: FORMAS.manopla, lim: [[-.85, -2.95, -.75], [.85, .62, .95]], passo: .0078, partes: [4, 5] },
}
export const frag = (f) => `precision highp float;in vec2 vUv;layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform vec3 mi,ma;uniform float z;
${RUIDO}${HD}${PANO}${semRebites(f.map)}
void main(){for(int i=0;i<9;i++)D[i]=1e3;vec3 p=vec3(mix(mi.xy,ma.xy,vUv),z);vec2 r=map(p);D[int(r.y)]=min(D[int(r.y)],r.x);
${[...f.partes, 0, 0, 0, 0, 0, 0, 0, 0].slice(0, 8).map((k, i) => `${i < 4 ? 'a' : 'b'}[${i % 4}]=${k ? `clamp(D[${k}]*(${(.25 / f.passo).toFixed(4)})*.5+.5,0.,1.)` : '1.'};`).join('')}}`
