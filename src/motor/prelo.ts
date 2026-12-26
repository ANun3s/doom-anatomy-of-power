import * as T from 'three'
import { COMUM, VTELA } from './glsl'
import { CAPITULOS, N, medir, momento, local, lim, suave, type Trecho, type Passagem } from './roteiro'
import { vivo, rapidez } from './estado'
import { entregar } from './chapas'
import type { Cena } from './cena'
import { Palco } from '../three/palco'
const FOV = 34
const TIPO: Record<Passagem, number> = { corte: 0, virada: 0, tinta: 1, reticula: 2, rasgo: 3, hachura: 4, janela: 5, linha: 6, mesa: 7, profundidade: 7, colapso: 8 }
const ACABAMENTO = /* glsl */ `${COMUM}
in vec2 vUv;out vec4 o;uniform sampler2D A,B,papelT;uniform vec2 res,foco,arco;uniform vec4 alvo;uniform float t,tempo,vel,imp,qual;uniform int tipo;uniform vec2 fuga;
float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){
 vec2 uv=vUv,px=(uv-.5)*res;float dg=length(res);
 float bd=1.-smoothstep(0.,.10,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 uv+=bd*vel*vec2(sin(px.y*.013+tempo*3.),sin(px.x*.011+tempo*2.6))*.0032;      // as margens cedem com a velocidade
 vec3 a=texture(A,uv).rgb,c=a;
 if(tipo==1){float n=fbm(px*.0052+3.)*.74+vn(px*.034)*.19+vn(px*.13)*.07;
  c=mix(c,TINTA,smoothstep(n-.010,n+.010,t*1.45));c=mix(c,texture(B,uv).rgb,smoothstep(n-.006,n+.012,(t-.36)*1.62));}
 else if(tipo==2){float r=length(px)/dg;float p=res.y/34.;
  if(t<.56){float d=clamp(t*3.2-(.5-r)*.9-.05,0.,1.);c=mix(a,TINTA,ret(px,d,p,.42));if(t>.5)c=mix(c,TINTA,(t-.5)/.06);}
  else{float d=clamp((t-.56)*3.4-r*.9,0.,1.);c=mix(TINTA,texture(B,uv).rgb,ret(px,d,p*.8,1.1));if(t>.96)c=mix(c,texture(B,uv).rgb,(t-.96)/.04);}}
 else if(tipo==3){vec2 n=normalize(vec2(1.,.46)),d=vec2(-n.y,n.x);float al=dot(px,d)/dg+.5;
  float g=dg*.62*pow(clamp(t*1.45-(1.-al)*.45,0.,1.),1.6);float j=(fbm(vec2(dot(px,d)*.02,3.))-.5)*64.+(vn(vec2(dot(px,d)*.12,8.))-.5)*13.;
  vec3 b=texture(B,uv).rgb;c=b;float s=dot(px,n)-j;float sp=s-g,sm=-s-g;
  float som=max(smoothstep(46.,0.,-sp)*step(sp,0.),smoothstep(46.,0.,-sm)*step(sm,0.))*smoothstep(0.,.05,t)*step(t,.999);
  c=mix(c,TINTA,hac(px,som*.8,6.,.9)*step(1.,g));
  vec3 fib=PAPEL*1.05;float f=vn(px*.35)*7.;
  if(sp>0.){vec3 z=texture(A,uv-n*g/res).rgb;c=mix(fib,z,smoothstep(9.+f,11.+f,sp+(g<1.?99.:0.)));if(sp<1.6&&g>1.)c=TINTA;}
  if(sm>0.){vec3 z=texture(A,uv+n*g/res).rgb;c=mix(fib,z,smoothstep(5.+f,7.+f,sm+(g<1.?99.:0.)));if(sm<1.6&&g>1.)c=TINTA;}}
 else if(tipo==4){float pos=dot(uv,normalize(vec2(1.,.35)))/1.28;float k=clamp((t*1.75-pos)*1.9,0.,1.);float k2=clamp((t*1.75-pos-.16)*1.9,0.,1.);
  c=mix(c,TINTA,hac(px,k*1.35,15.,.72));c=mix(c,texture(B,uv).rgb,max(hac(px,k2*1.35,15.,.72),step(.999,k2)));}
 else if(tipo==5){float e=t*t*(3.-2.*t);float w=mix(arco.x,res.x*.62,e*e),h=mix(arco.y,res.y*.62,e*e);vec2 p=px-mix(foco,vec2(0),e);
  float m=smoothstep(.35,.95,t);float kk=w*.55;float y=p.y-h*.30;float ar=max(y>0.?length(vec2(abs(p.x)+kk,y*.86))-(w+kk):abs(p.x)-w,-p.y-h);float s=mix(ar,box(p,vec2(w,h)),m);
  float b=mix(3.,26.,sin(t*3.1416));vec3 z=texture(B,uv).rgb;c=mix(c,TINTA,smoothstep(b+1.,b-1.,s+(vn(px*.05)-.5)*3.));c=mix(c,PAPEL,smoothstep(1.,-1.,s));c=mix(c,z,smoothstep(1.,-1.,s)*smoothstep(.04,.35,t+.2*vn(px*.02)));}
 else if(tipo==6){float n=length((px-foco)/res*vec2(1.,.8))*.78+fbm(px*.006)*.34;float f=t*1.62-.16;
  float dn=f-n;c=mix(c,VERDE,step(0.,dn+.05)*hac(px,.35*smoothstep(-.05,0.,dn),9.,1.57)*step(dn,.09));c=mix(c,texture(B,uv).rgb,smoothstep(0.,.012,dn));
  c=mix(c,TINTA,smoothstep(.006,.002,abs(dn)));}
 else if(tipo==7){vec4 b=texture(B,uv);c=a*(1.-b.a)+b.rgb;}
 else if(tipo==8){float e=t*t*(3.-2.*t);vec2 ce=mix(vec2(0),alvo.xy,e),hf=mix(res*.5,alvo.zw*.5,e);vec2 p=(px-ce)/hf;c=texture(B,uv).rgb;
  float s=box(px-ce,hf);float n=fbm(px*.007+9.)*.8+vn(px*.05)*.2;vec3 z=texture(A,p*.5+.5).rgb;float seca=smoothstep(n-.01,n+.01,(t-.55)*2.3);
  c=mix(c,mix(z,c,seca),step(s,0.));c=mix(c,TINTA,smoothstep(5.,3.,abs(s+2.))*step(.002,t)*(1.-smoothstep(.9,1.,t)));}
 // linhas de velocidade: só nos momentos de impacto
 float sv=vel*imp;if(sv>.02){vec2 d=px-fuga;float an=atan(d.y,d.x)*46.,id=floor(an);float r=length(d)/dg;float h=h21(vec2(id,3.));
  float l=step(.55,h)*smoothstep(.22+.30*h21(vec2(id,9.)),.62,r)*smoothstep(.5,.5-.42*sv*h,abs(fract(an)-.5+.06*sin(r*9.+id)));
  float lu=dot(c,vec3(.33));c=mix(c,lu>.4?TINTA:PAPEL,l*.85*smoothstep(.02,.25,sv));}
 // papel e tinta: o acabamento é um só, do princípio ao fim
 vec3 p1=texture(papelT,px/900.).rgb,p2=texture(papelT,rot(1.1)*px/1730.+.37).rgb;
 float lu=dot(c,vec3(.299,.587,.114));
 float fibra=(p1.r-.5)*.085+(p2.g-.5)*.075;c*=1.+fibra*smoothstep(.15,.8,lu);
 c+=(1.-smoothstep(.04,.30,lu))*(smoothstep(.70,.93,p1.b)*.10+(p2.r-.5)*.022);              // tinta que não pegou
 float ve=smoothstep(.35,.02,min(min(vUv.x,1.-vUv.x)*res.x/res.y,min(vUv.y,1.-vUv.y)))*(.35+.65*p2.g);c=mix(c,c*vec3(.86,.79,.63),ve*.42*smoothstep(.3,.9,lu));
 o=vec4(c,1.);
}`
const PAPEL = /* glsl */ `${COMUM}
in vec2 vUv;out vec4 o;
float vt(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(mod(i,P)),h21(mod(i+vec2(1,0),P)),f.x),mix(h21(mod(i+vec2(0,1),P)),h21(mod(i+vec2(1,1),P)),f.x),f.y);}
void main(){vec2 u=vUv;float f=0.;for(int i=0;i<3;i++){float k=float(i);vec2 w=u*vec2(64.,512.);if(i==1)w=u*vec2(512.,48.);if(i==2)w=u*vec2(256.);f+=vt(w+k*3.,i==0?512.:512.)*.33;}
 float m=vt(u*5.,5.)*.5+vt(u*13.,13.)*.3+vt(u*37.,37.)*.2;float g=vt(u*420.,420.)*.6+vt(u*170.,170.)*.4;o=vec4(f,m,g,1.);}`
// folha que vira: enrola num cilindro (posição do vinco + raio)
const VFOLHA = /* glsl */ `uniform vec2 dir;uniform float eixo,raio;out vec2 vU;out float vA;out float vX;void main(){vec2 p=position.xy;vU=uv;float d=dot(p,dir)-eixo;vec3 q=vec3(p,0.);vA=0.;vX=d;
 if(d>0.){float a=min(d/raio,3.14159);vA=a;vec2 b=p-dir*d;if(d/raio<3.14159)q=vec3(b+dir*raio*sin(a),raio*(1.-cos(a)));else q=vec3(b-dir*(d-3.14159*raio),2.*raio+ (d-3.14159*raio)*.05);}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`
const FFOLHA = /* glsl */ `${COMUM}
in vec2 vU;in float vA,vX;out vec4 o;uniform sampler2D A;uniform vec2 res;
void main(){vec2 px=vU*res;vec3 c;float b=min(min(vU.x,1.-vU.x)*res.x,min(vU.y,1.-vU.y)*res.y);
 if(gl_FrontFacing){c=texture(A,vU).rgb;float s=smoothstep(.25,1.5,vA);c=mix(c,TINTA,hac(px,s*.8,7.,.5));}
 else{c=PAPEL*mix(.90,1.,smoothstep(1.6,3.0,vA));vec3 g=texture(A,vU).rgb;c=mix(c,c*.90,1.-dot(g,vec3(.33)));   // a impressão transparece no verso
  float s=1.-smoothstep(1.55,2.5,vA);c=mix(c,TINTA,hac(px,s*.72,8.,.5));}
 if(b<2.2&&vX>-2.)c=TINTA;else if(b<4.4&&vX>0.)c=PAPEL*.78;
 o=vec4(c,1.);}`
const SOMBRA = /* glsl */ `${COMUM}
in vec2 vUv;out vec4 o;uniform vec2 res,dir;uniform float eixo,raio,forca;void main(){vec2 px=(vUv-.5)*res;float d=dot(px,dir)-eixo;
 float s=smoothstep(raio*5.5,raio*.6,d)*step(-raio*3.4,d)*forca;float k=max(ret(px,s*.95,8.,.5),smoothstep(raio*1.5,raio*.7,d)*.92*step(-raio*3.4,d)*forca);o=vec4(TINTA*k,k);}`

export class Prelo {
  r: T.WebGLRenderer; cam = new T.PerspectiveCamera(FOV, 1, 1, 60000); cenas: Cena[] = []; trechos: Trecho[]; total: number
  private A = this.rt(); private B = this.rt(); private C = this.rt(true); private tela = new T.Mesh(new T.PlaneGeometry(2, 2)); private cenaTela = new T.Scene(); private fim: T.ShaderMaterial; private papel: T.WebGLRenderTarget
  private folha: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>; private cenaFolha = new T.Scene(); private sombra: T.ShaderMaterial
  escala = 1; abertura = 0; forcar: { de: number; para: number; t: number; tipo: Passagem } | null = null
  aoMudar?: (m: { a: number; b: number; t: number }) => void
  constructor(public tela2: HTMLCanvasElement, celular: boolean) {
    const r = this.r = new T.WebGLRenderer({ canvas: tela2, antialias: false, alpha: false, powerPreference: 'high-performance' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false; r.sortObjects = true; Palco.r = r
    this.escala = celular ? .8 : 1; const m = medir(this.escala); this.trechos = m.trechos; this.total = m.total
    this.tela.frustumCulled = false; this.cenaTela.add(this.tela)
    this.fim = this.mat(ACABAMENTO, { A: { value: null }, B: { value: null }, papelT: { value: null }, res: { value: new T.Vector2() }, foco: { value: new T.Vector2() }, arco: { value: new T.Vector2(40, 90) }, alvo: { value: new T.Vector4(0, 0, 100, 100) }, fuga: { value: new T.Vector2() }, t: { value: 0 }, tempo: { value: 0 }, vel: { value: 0 }, imp: { value: 0 }, qual: { value: 1 }, tipo: { value: 0 } })
    this.papel = new T.WebGLRenderTarget(1024, 1024, { depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.passe(this.mat(PAPEL, {}), this.papel); this.fim.uniforms.papelT.value = this.papel.texture
    this.folha = new T.Mesh(new T.PlaneGeometry(1, 1, 110, 70), new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VFOLHA, fragmentShader: FFOLHA, side: T.DoubleSide, uniforms: { A: { value: null }, res: { value: new T.Vector2() }, dir: { value: new T.Vector2(1, 0) }, eixo: { value: 0 }, raio: { value: 80 } } })); this.folha.frustumCulled = false; this.cenaFolha.add(this.folha)
    this.sombra = this.mat(SOMBRA, { res: { value: new T.Vector2() }, dir: { value: new T.Vector2(1, 0) }, eixo: { value: 0 }, raio: { value: 80 }, forca: { value: 1 } }); this.sombra.transparent = true; this.sombra.premultipliedAlpha = true; this.sombra.blending = T.CustomBlending; this.sombra.blendSrc = T.OneFactor; this.sombra.blendDst = T.OneMinusSrcAlphaFactor
  }
  rt(prof = false) { return new T.WebGLRenderTarget(4, 4, { depthBuffer: prof, generateMipmaps: false, samples: 0 }) }
  mat(f: string, u: Record<string, T.IUniform>) { return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VTELA, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }) }
  passe(m: T.ShaderMaterial, alvo: T.WebGLRenderTarget | null) { this.tela.material = m; this.r.setRenderTarget(alvo); this.r.render(this.cenaTela, this.cam) }
  medida(W: number, H: number, dpr: number) {
    vivo.W = W; vivo.H = H; vivo.dpr = dpr; vivo.retrato = W / H < .86; this.r.setPixelRatio(dpr); this.r.setSize(W, H, false)
    for (const t of [this.A, this.B, this.C]) t.setSize(Math.round(W * dpr), Math.round(H * dpr))
    this.cam.aspect = W / H; this.cam.position.z = this.dist = H / 2 / Math.tan(FOV * Math.PI / 360); this.cam.updateProjectionMatrix()
    this.fim.uniforms.res.value.set(W, H); this.folha.geometry.dispose(); this.folha.geometry = new T.PlaneGeometry(W, H, 110, 70); this.folha.material.uniforms.res.value.set(W, H); this.sombra.uniforms.res.value.set(W, H)
    for (const c of this.cenas) c.montar(W, H, vivo.retrato)
  }
  dist = 1
  desenhar(c: Cena, u: number, alvo: T.WebGLRenderTarget, vazado = false) {
    c.preparar(u); if (!c.falhou) for (const q of c.palcos) q.imprimir(this.r, vivo.tempo); c.antes?.(this); this.cam.position.set(c.vista.x, c.vista.y, this.dist + c.vista.z); this.cam.rotation.z = c.vista.rz; this.cam.updateMatrixWorld()
    const p = c.papel; this.r.setRenderTarget(alvo); this.r.setClearColor(new T.Color(p[0], p[1], p[2]), vazado ? 0 : 1); if (vazado) this.r.setClearColor(0, 0); this.r.clear(); this.r.render(c.cena, this.cam); this.cam.position.set(0, 0, this.dist); this.cam.rotation.z = 0; this.cam.updateMatrixWorld()
  }
  // geometria da virada: partilhada com o DOM (o texto da capa é cortado pelo vinco)
  vinco(t: number) { const { W, H } = vivo, a = -.52 * (1 - suave(t, 0, .8)), dx = Math.cos(a), dy = Math.sin(a), E = (W * dx + H * Math.abs(dy)) / 2, raio = Math.min(W, H) * (.05 + .11 * Math.sin(Math.PI * lim(t * .9 + .06))); return { dx, dy, raio, eixo: E - (E * 2 + raio * 4) * (t < .5 ? 2 * t * t * .9 + t * .1 : 1 - (1 - t) ** 2 * 2) } }
  private virar(cima: number, uc: number, baixo: number, ub: number, t: number) {
    this.desenhar(this.cenas[cima], uc, this.A); this.desenhar(this.cenas[baixo], ub, this.C)
    const v = this.vinco(t), s = this.sombra.uniforms, f = this.folha.material.uniforms; s.dir.value.set(v.dx, v.dy); s.eixo.value = v.eixo; s.raio.value = v.raio; s.forca.value = 1 - suave(t, .8, 1); this.passe(this.sombra, this.C)
    f.A.value = this.A.texture; f.dir.value.set(v.dx, v.dy); f.eixo.value = v.eixo; f.raio.value = v.raio; this.r.setRenderTarget(this.C); this.r.clearDepth(); this.r.render(this.cenaFolha, this.cam); return this.C
  }
  // vizinhança: só o capítulo actual e os próximos ficam na memória
  private janela(a: number) { for (let i = 0; i < N; i++) { const c = this.cenas[i]; if (Math.abs(i - a) <= 1 || i === a + 2) c.carregar(); else if (Math.abs(i - a) > 3) c.descarregar() } }
  private aAntes = -1; private conta = 0
  quadro(s: number) {
    if (this.abertura < .5 || ++this.conta % 4 === 0) entregar(this.r)
    let m = momento(this.trechos, s); const u = this.trechos.map((t) => local(t, s)); if (this.forcar) m = { a: this.forcar.de, b: this.forcar.para, t: this.forcar.t, tipo: this.forcar.tipo }
    vivo.u.set(u); const alvoA = m.b >= 0 && m.t > .5 ? m.b : m.a; if (alvoA !== this.aAntes) { this.aAntes = alvoA; this.janela(alvoA) }
    const f = this.fim.uniforms; f.t.value = m.t; f.tempo.value = vivo.tempo; f.vel.value = vivo.calmo ? 0 : rapidez(); f.imp.value = CAPITULOS[m.a].impacto; f.tipo.value = 0
    const a = this.cenas[m.a], b = m.b >= 0 ? this.cenas[m.b] : null, ua = this.forcar ? 1 : u[m.a], ub = this.forcar ? this.uDestino : m.b >= 0 ? u[m.b] : 0
    if (vivo.calmo && b) { this.desenhar(m.t < .5 ? a : b, m.t < .5 ? 1 : 0, this.A); f.A.value = this.A.texture } // movimento reduzido: troca directa, sem viagem
    else if (m.tipo === 'virada' && b) f.A.value = this.virar(m.a, ua, m.b, ub, .035 + m.t * .965).texture
    else if (!b && m.a === 0 && !vivo.calmo && this.abertura > .5) f.A.value = this.virar(0, ua, 1, -1, .035 * suave(this.abertura, .6, 1) * (1 + .22 * Math.sin(vivo.tempo * 1.1))).texture
    else {
      this.desenhar(a, ua, this.A); f.A.value = this.A.texture
      if (b) { this.desenhar(b, ub, this.B, m.tipo === 'mesa' || m.tipo === 'profundidade'); f.B.value = this.B.texture; f.tipo.value = TIPO[m.tipo]; const g = a.ganchos(b, m.tipo); f.foco.value.set(g.foco[0], g.foco[1]); f.arco.value.set(g.arco[0], g.arco[1]); f.alvo.value.set(...g.alvo) }
    }
    f.fuga.value.set(a.fuga.x, a.fuga.y); this.passe(this.fim, null); this.aoMudar?.(m)
  }
  uDestino = 0
  // compila e desenha uma vez, fora de vista, os shaders de cada capítulo (sem bloquear a leitura)
  private mini = new T.WebGLRenderTarget(16, 16, { depthBuffer: false })
  async aquecer(is: number[], vivoAinda: () => boolean) { for (const i of is) { const c = this.cenas[i]; await this.r.compileAsync(c.cena, this.cam); if (!vivoAinda()) return; const g = (c as unknown as { grupo?: T.Group }).grupo; if (g) { await new Promise((r) => requestAnimationFrame(r)); if (!vivoAinda()) return; this.r.setRenderTarget(this.mini); this.r.render(g, this.cam) }; for (const q of c.quadros) { await new Promise((r) => requestAnimationFrame(r)); if (!vivoAinda()) return; const v = q.visible; q.visible = true; this.r.setRenderTarget(this.mini); this.r.render(q, this.cam); q.visible = v } } }
}
