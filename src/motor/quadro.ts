import * as T from 'three'
import { COMUM } from './glsl'
import { pedir, largar, type Chapa, vazia } from './chapas'
import { escalaCamada } from './roteiro'
import { vivo } from './estado'
// QUADRO — o painel de HQ. Quadrilátero livre com moldura a nanquim, janela em profundidade
// (camadas em estenope) e três tintas independentes: traço, hachura e verde.
export interface Camada {
  img: string | Chapa; d: number; x?: number; y?: number; h: number // centro e altura em unidades do quadro (1 = altura de referência)
  traco?: number; cheio?: number; hachura?: number; verde?: number; op?: number; risca?: number
  onda?: number; par?: boolean; riscaV?: number; riscaH?: number; glsl?: string; espelho?: boolean; temVerde?: boolean
}
export interface OpQuadro { camadas?: Camada[]; fundo?: string; frente?: string; borda?: number; uni?: Record<string, T.IUniform>; ordem?: number; transparente?: boolean }
const geo = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6); return g })()
const VERT = /* glsl */ `uniform vec2 uC[4];out vec2 vP;void main(){vec2 a=mix(uC[0],uC[1],position.x),b=mix(uC[3],uC[2],position.x);vP=mix(a,b,position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,0.,1.);}`
export class Quadro extends T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  cam = { x: 0, y: 0, z: 0 }; esc = 100; foco = { x: 0, y: 0 }
  camadas: (Camada & { chapa?: Chapa })[]
  u: Record<string, T.IUniform>
  constructor(op: OpQuadro) {
    const cs = (op.camadas ?? []).map((c) => ({ ...c })) as (Camada & { chapa?: Chapa })[], n = cs.length
    const u: Record<string, T.IUniform> = {
      uC: { value: [new T.Vector2(-50, -50), new T.Vector2(50, -50), new T.Vector2(50, 50), new T.Vector2(-50, 50)] }, uEsc: { value: 100 }, uFoco: { value: new T.Vector2() },
      uBorda: { value: op.borda ?? 0 }, uTraca: { value: 1 }, uRevela: { value: 1 }, uTempo: { value: 0 }, uMis: { value: new T.Vector2(.9, -.6) }, uVerde: { value: new T.Vector3(.145, .545, .271) }, uTom: { value: 0 }, uVel: { value: 0 }, uP: { value: 0 }, uDpr: { value: 1 },
      uT: { value: Array.from({ length: Math.max(1, n) }, () => null) }, uX: { value: Array.from({ length: Math.max(1, n) }, () => new T.Vector4(0, 0, 1, 1)) }, uO: { value: Array.from({ length: Math.max(1, n) }, () => new T.Vector4(1, 1, 1, 1)) }, uS: { value: Array.from({ length: Math.max(1, n) }, () => new T.Vector4(1, 1, 1, 1)) }, uG: { value: Array.from({ length: Math.max(1, n) }, () => new T.Vector2(1, 1)) }, ...op.uni,
    }
    const cod = cs.map((c, i) => /* glsl */ `{
 vec2 l=(${c.par ? 'vec2(abs(q.x),q.y)' : 'q'}*uX[${i}].z+uX[${i}].xy)/uG[${i}];${c.onda ? `{float cai=clamp(.5-l.y,0.,1.);l.x+=sin(l.y*9.+uTempo*1.7+${i}.)*${c.onda.toFixed(3)}*cai*(1.+uVel);l.y+=sin(l.x*11.+uTempo*1.3+${i * 2}.)*${(c.onda * .4).toFixed(4)}*cai;}` : ''}
 vec2 t=l+.5;${c.espelho ? 't.x=1.-t.x;' : ''}
 if(uX[${i}].w>.003&&t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){
  vec4 s=texture(uT[${i}],t);vec4 o=uO[${i}];float a=s.a;
  float k=s.r,vv=1.;
  if(uS[${i}].x<.995){float m=textureLod(uT[${i}],t,3.2).r;float bo=smoothstep(.22,.55,abs(s.r-m))*step(.02,a),rm=vn(l*9.+${i}.7)*.6+vn(l*34.)*.25+.1;k=max(bo,s.r*smoothstep(rm-.02,rm+.02,uS[${i}].x*1.02));}
  if(min(uS[${i}].y,min(uS[${i}].z,uS[${i}].w))<.995){float r=(vn(l*7.+${i}.3)*.45+vn(l*31.)*.12+(l.x+.5)*.43);vec3 v=smoothstep(vec3(r-.02),vec3(r+.02),uS[${i}].yzw*1.06);k*=v.x;s.b*=v.z;vv=v.y;}
  float g=${c.temVerde === false ? '0.' : `texture(uT[${i}],t+uMis*uX[${i}].z/(uEsc*uG[${i}])).g*vv`};
  k=nit(k)*o.x;float hh=nit(s.b)*o.y;g=nit(g)*o.z;float al=nit(a)*uX[${i}].w;
  vec3 c=mix(papel,uVerde,g);c=mix(c,tinta,max(k,hh));col=mix(col,c,al);cob=max(cob,al);
 }
 ${c.glsl ?? ''}
}`).join('\n')
    const frag = /* glsl */ `${COMUM}
in vec2 vP;out vec4 saida;
uniform vec2 uC[4],uFoco,uMis;uniform float uEsc,uBorda,uTraca,uRevela,uTempo,uTom,uVel,uP,uDpr;uniform vec3 uVerde;
uniform sampler2D uT[${Math.max(1, n)}];uniform vec4 uX[${Math.max(1, n)}],uO[${Math.max(1, n)}];uniform vec4 uS[${Math.max(1, n)}];uniform vec2 uG[${Math.max(1, n)}];
${Object.keys(op.uni ?? {}).map((k) => { const v = op.uni![k].value; return `uniform ${typeof v === 'number' ? 'float' : v instanceof T.Vector2 ? 'vec2' : v instanceof T.Vector3 ? 'vec3' : v instanceof T.Vector4 ? 'vec4' : 'sampler2D'} ${k};` }).join('')}
float nit(float v){return smoothstep(.22,.78,v);}
float lado(vec2 p,vec2 a,vec2 b){vec2 e=b-a;return (e.x*(p.y-a.y)-e.y*(p.x-a.x))/max(length(e),1e-4);}
void main(){
 vec2 tr=vec2(vn(vP*.045),vn(vP*.045+40.))*2.-1.;vec2 pBase=vP+tr*min(uBorda*.42,2.2);
 vec4 eB=vec4(lado(pBase,uC[0],uC[1]),lado(pBase,uC[1],uC[2]),lado(pBase,uC[2],uC[3]),lado(pBase,uC[3],uC[0]));
 float sd=min(min(eB.x,eB.y),min(eB.z,eB.w));float aa=.75/uDpr;
 float mask=smoothstep(-aa,aa,sd);if(mask<=0.&&uBorda<=0.)discard;
 vec2 q=(vP-uFoco)/uEsc;vec3 papel=PAPEL,tinta=TINTA;vec3 col=papel;float cob=${op.transparente ? '0.' : '1.'};
 ${op.fundo ?? ''}
 ${cod}
 ${op.frente ?? ''}
 col=mix(col,tinta,uTom*hac(vP,.75,7.,.8));
 float al=cob;
 if(uRevela<.999){float r=fbm(vP*.011+uC[0]*.01)*.62+vn(vP*.07)*.16+.22*clamp(1.-sd/220.,0.,1.);float v=smoothstep(r-.012,r+.012,uRevela*1.04);
  float bo=smoothstep(r-.055,r-.03,uRevela*1.04);col=mix(tinta,col,v);al*=bo;}
 if(uBorda>0.){ // a moldura é riscada: percorre o perímetro
  vec2 c=(uC[0]+uC[2])*.5;float an=fract(atan(vP.x-c.x,-(vP.y-c.y))/6.28318+.62);
  float w=uBorda*(.72+.6*vn(vP*.02+7.));float b=smoothstep(w+aa,w-aa,sd)*step(an,uTraca*1.001);
  col=mix(col,tinta,b);al=max(al,b);}
 al*=mask;if(al<.004)discard;
 saida=vec4(col*al,al);
}`
    const mat = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: frag, uniforms: u, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide })
    super(geo, mat); this.u = u; this.camadas = cs; this.frustumCulled = false; this.renderOrder = op.ordem ?? 0
  }
  carregar() { for (const c of this.camadas) c.chapa ??= typeof c.img === 'string' ? pedir(c.img) : c.img }
  descarregar() { for (const c of this.camadas) if (typeof c.img === 'string' && c.chapa) { largar(c.img); c.chapa = undefined }; (this.u.uT.value as T.Texture[]).fill(vazia) }
  get pronto() { return this.camadas.every((c) => c.chapa?.pronta) }
  // cantos em px, relativos ao centro do quadro: esquerda-baixo, direita-baixo, direita-cima, esquerda-cima
  cantos(...p: number[]) { const v = this.u.uC.value as T.Vector2[]; for (let i = 0; i < 4; i++) v[i].set(p[i * 2], p[i * 2 + 1]); return this }
  ret(x: number, y: number, w: number, h: number, inc = 0) { this.position.x = x; this.position.y = y; return this.cantos(-w / 2 - inc, -h / 2, w / 2 - inc, -h / 2, w / 2 + inc, h / 2, -w / 2 + inc, h / 2) }
  cobrir(w: number, h: number, asp = 16 / 9) { this.esc = Math.max(h, w / asp); return this }
  // posição (px, relativa ao quadro) de um ponto uv de uma camada, depois da perspectiva
  ponto(i: number, uv: [number, number]) { const c = this.camadas[i], a = c.chapa?.asp ?? 1, k = escalaCamada(c.d, this.cam.z), x = (uv[0] - .5) * c.h * a + (c.x ?? 0), y = (uv[1] - .5) * c.h + (c.y ?? 0); return { x: (x - this.cam.x / c.d) * k * this.esc + this.foco.x, y: (y - this.cam.y / c.d) * k * this.esc + this.foco.y, k } }
  atualizar() {
    const { u, cam } = this; u.uEsc.value = this.esc; (u.uFoco.value as T.Vector2).set(this.foco.x, this.foco.y); u.uTempo.value = vivo.tempo; u.uVel.value = Math.min(1, Math.abs(vivo.vel) / 3); u.uDpr.value = vivo.dpr
    this.camadas.forEach((c, i) => {
      if (!c.chapa) return
      const w = c.h * c.chapa.asp, k = (c.d - cam.z) / c.d, perto = c.d - cam.z, op = (c.op ?? 1) * Math.min(1, Math.max(0, (perto / c.d - .05) / .10)) * (c.chapa.pronta ? 1 : 0)
      ;(u.uT.value as T.Texture[])[i] = c.chapa.tex
      // l = (q·k + cam/d − pos)/tamanho
      ;(u.uX.value as T.Vector4[])[i].set(0, 0, 0, op)
      const X = (u.uX.value as T.Vector4[])[i]; X.z = Math.max(k, .0001); (u.uG.value as T.Vector2[])[i].set(w, c.h); X.x = cam.x / c.d - (c.x ?? 0); X.y = cam.y / c.d - (c.y ?? 0)
      ;(u.uO.value as T.Vector4[])[i].set(c.traco ?? 1, c.hachura ?? 1, c.verde ?? 1, 1); (u.uS.value as T.Vector4[])[i].set(c.cheio ?? 1, c.risca ?? 1, c.riscaV ?? c.risca ?? 1, c.riscaH ?? c.risca ?? 1)
    })
  }
}
