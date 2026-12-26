export const COMUM = /* glsl */ `
precision highp float;
const vec3 PAPEL=vec3(.929,.910,.851),TINTA=vec3(.043,.047,.039),VERDE=vec3(.145,.545,.271),ESMERALDA=vec3(.063,.224,.137),ARCANO=vec3(.514,.882,.412),SANGUE=vec3(.580,.165,.137);
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+3.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=.5*vn(p);p=p*2.03+17.1;s+=.25*vn(p);p=p*2.01+9.2;s+=.125*vn(p);return s/.875;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// retícula Ben-Day: d = densidade 0..1, px = coordenada em píxeis
float ret(vec2 px,float d,float per,float ang){vec2 u=rot(ang)*px/per;vec2 f=fract(u)-.5;float r=sqrt(clamp(d,0.,1.))*.74;return smoothstep(r+.9/per,r-.9/per,length(f))*step(.004,d);}
// hachura de largura viva
float hac(vec2 px,float d,float per,float ang){vec2 u=rot(ang)*px;float k=u.y/per+(vn(px*.012)-.5)*1.3;float id=floor(k);float w=d*(.75+.5*vn(vec2(u.x*.02+id*7.,id)));float x=abs(fract(k)-.5)*2.;float a=1.8/per;return smoothstep(1.-w-a,1.-w+a,x)*step(.02,d);}
`
export const VTELA = /* glsl */ `out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`
