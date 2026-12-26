import * as T from 'three'
import { RUIDO } from './nanquim.js'
// Construtor: tudo vira uma só malha com atributos (id, verde, viés de tom, textura).
let NID = 1
export class Obra {
  constructor() { this.p = []; this.n = []; this.a = [] }
  add(g, o = {}) {
    if (g.index) g = g.toNonIndexed()
    if (o.liso === undefined) g.computeVertexNormals()
    const m = o.m; if (m) { g.applyMatrix4(m); if (m.determinant() < 0) { const q = g.attributes.normal.array; for (let i = 0; i < q.length; i++) q[i] *= -1 } }
    const P = g.attributes.position.array, N = g.attributes.normal.array
    const id = o.id ?? (NID = (NID % 900) + 1)
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]) }
    for (let i = 0; i < P.length / 3; i++) this.a.push(id, o.g ? 1 : 0, o.t ?? 0, o.x ?? 0)
    return this
  }
  at(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) { return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s)) }
  // y = base
  box(x, y, z, w, h, d, o = {}) { return this.add(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), { m: this.at(x, y, z, o.ry, o.rx, o.rz), ...o }) }
  cyl(x, y, z, r1, r0, h, o = {}) { return this.add(new T.CylinderGeometry(r1, r0, h, o.seg ?? 20, o.hs ?? 1, !!o.open).translate(0, h / 2, 0), { m: this.at(x, y, z, o.ry, o.rx, o.rz), ...o }) }
  cone(x, y, z, r, h, o = {}) { return this.cyl(x, y, z, 0, r, h, o) }
  tor(x, y, z, r, q, o = {}) { return this.add(new T.TorusGeometry(r, q, o.ts ?? 8, o.seg ?? 36, o.arc ?? Math.PI * 2), { m: this.at(x, y, z, o.ry, o.rx, o.rz), ...o }) }
  sph(x, y, z, r, o = {}) { return this.add(new T.SphereGeometry(r, 24, 16), { m: this.at(x, y, z, o.ry, o.rx, o.rz, o.s), ...o }) }
  lathe(x, y, z, pts, o = {}) { return this.add(new T.LatheGeometry(pts.map((q) => new T.Vector2(q[0], q[1])), o.seg ?? 28), { m: this.at(x, y, z, o.ry, o.rx, o.rz, o.s), ...o }) }
  tubo(pts, r, o = {}) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), o.seg ?? 48, r, 8), { ...o }) }
  extr(shape, depth, x, y, z, o = {}) { return this.add(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: !!o.bis, bevelSize: o.bis ?? 0, bevelThickness: o.bis ?? 0, bevelSegments: 1, curveSegments: o.cs ?? 14 }), { m: this.at(x, y, z, o.ry, o.rx, o.rz, o.s), ...o }) }
  fita(pts, w, o = {}) { // fita vertical (estandarte, papel): pts [x,y,z]
    const g = new T.BufferGeometry(), v = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; const q = [[a[0] - w / 2, a[1], a[2]], [a[0] + w / 2, a[1], a[2]], [b[0] - w / 2, b[1], b[2]], [b[0] + w / 2, b[1], b[2]]]; v.push(...q[0], ...q[2], ...q[1], ...q[1], ...q[2], ...q[3]) }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return this.add(g, o)
  }
  relevo(f, x0, x1, z0, z1, nx, nz, o = {}) {
    const g = new T.PlaneGeometry(1, 1, nx, nz), P = g.attributes.position
    for (let i = 0; i < P.count; i++) { const x = x0 + (P.getX(i) + .5) * (x1 - x0), z = z1 + (P.getY(i) + .5) * (z0 - z1); P.setXYZ(i, x, f(x, z), z) }
    g.computeVertexNormals(); return this.add(g, { ...o, liso: o.facetas ? undefined : 1 })
  }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('a', new T.Float32BufferAttribute(this.a, 4)); return g }
}
export const GV = /* glsl */ `in vec4 a;out vec3 vP,vN;flat out vec4 vA;out float vD;
void main(){vP=position;vN=normal;vA=a;vec4 m=viewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`
export const GF = /* glsl */ `precision highp float;precision highp sampler2D;
in vec3 vP,vN;flat in vec4 vA;in float vD;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform vec3 luz;uniform float ponto,amb,forca,nevoa,nevoa0,texe,alt,altK;uniform mat4 sombraM;uniform sampler2D sombraT;uniform float sombraB;
${RUIDO}
float tij(vec2 u){float l=floor(u.y);u.x+=mod(l,2.)*.5;vec2 f=fract(u);float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y));
 float n=vn(floor(u)*3.7+.5+u*.9);return e<.055&&n>.52?1.:0.;}
float telha(vec2 u){float l=floor(u.y);u.x+=mod(l,2.)*.5;vec2 f=fract(u);float y=f.y-.35*abs(f.x-.5);return abs(y-.12)<.07&&vn(u*.8)>.38?1.:0.;}
void main(){
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 vec3 L=ponto>.5?normalize(luz-vP):normalize(luz);
 float d=max(dot(n,L),0.);
 vec4 s=sombraM*vec4(vP+n*sombraB,1.);vec3 c=s.xyz/s.w*.5+.5;float sh=1.;
 if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.){float z=texture(sombraT,c.xy).r;if(z<c.z-.0012)sh=0.;}
 float t=amb+forca*d*sh+vA.z;
 t+=clamp((alt-vP.y)*altK,-.6,.6);
 float lin=0.;vec3 an=abs(n);
 vec2 u=an.y>an.x&&an.y>an.z?vP.xz:(an.x>an.z?vP.zy:vP.xy);
 if(vA.w>.5&&vA.w<1.5)lin=tij(u*vec2(1.,2.)*texe);
 else if(vA.w<2.5&&vA.w>1.5){float y=vP.y*texe*1.3;lin=telha(vec2((an.x>an.z?vP.z:vP.x)*texe*1.6,y));}
 else if(vA.w>2.5&&vA.w<3.5){float f=fbm(u*texe);t+=(f-.5)*.55;}
 else if(vA.w>3.5&&vA.w<4.5){float g=vn(vec2(u.x*texe*.35,u.y*texe*5.));float r=fract(u.y*texe*2.+vn(u*vec2(.4,1.)*texe)*1.4);lin=r<.07&&g>.45?1.:0.;}
 else if(vA.w>4.5){t+=.22*sin(u.y*texe*2.4+vn(u*.5)*3.);}
 t+=nevoa*smoothstep(nevoa0,nevoa0*2.6,vD);
 if(d*sh>.86)lin*=step(.5,vn(u*3.));
 vec3 vn_=normalize((viewMatrix*vec4(n,0.)).xyz);
 o0=vec4(vn_,vD);o1=vec4(clamp(t,0.,1.2),vA.x,vA.y,lin);
}`
