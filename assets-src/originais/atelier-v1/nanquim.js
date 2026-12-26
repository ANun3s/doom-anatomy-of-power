// A "impressora": recebe geometria (normal, profundidade, tom, identidade) e devolve chapas de tinta.
// Saída RGBA: R = preto (contorno + chapado) · G = verde · B = hachura · A = papel opaco.
export const RUIDO = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
export const VERT = /* glsl */ `out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
export const NANQUIM = /* glsl */ `
precision highp float;precision highp sampler2D;
in vec2 vUv;out vec4 o;
uniform sampler2D g0,g1;uniform vec2 res;
uniform float traco,preto,branco,passo,angulo,cruz,verdeMin,dobra,semente;
${RUIDO}
vec4 G0(vec2 p){return texelFetch(g0,ivec2(clamp(p,vec2(0),res-1.)),0);}
vec4 G1(vec2 p){return texelFetch(g1,ivec2(clamp(p,vec2(0),res-1.)),0);}
float linha(vec2 p,float ang,float per,float w,float curva,float k){
 vec2 d=vec2(cos(ang),sin(ang)),e=vec2(-d.y,d.x);
 float f=dot(p,e)/per+curva+(vn(p*.006+k)-.5)*1.5+(vn(p*.03+k)-.5)*.22;
 float id=floor(f),al=dot(p,d);
 w*=.72+.62*vn(vec2(al*.012+id*7.3,id*3.1+k));           // traço de largura viva
 w-=.10*step(.80,vn(vec2(al*.03+id*13.7,id+k)));          // falhas da pena
 float x=abs(fract(f)-.5)*2.;float aa=2.2/per;
 return smoothstep(1.-w-aa,1.-w+aa,x)*step(.015,w);
}
void main(){
 vec2 p=vUv*res;
 vec2 w=vec2(vn(p*.011+3.),vn(p*.011+31.))*2.-1.;
 vec2 w2=vec2(vn(p*.07+5.),vn(p*.07+51.))*2.-1.;
 vec2 q=p+w*2.6+w2*1.1;
 vec4 a=G0(q),b=G1(q);
 float ink=0.;
 float peso=traco*(.55+.95*vn(p*.016+9.+semente));
 bool cheio=b.y>.5;
 for(int i=0;i<8;i++){
  float t=float(i)*.785398;vec2 d=vec2(cos(t),sin(t));
  vec4 bb=G1(q+d*peso*1.35);
  bool c2=bb.y>.5;
  if(c2!=cheio){ink=1.;continue;}
  if(!cheio)continue;
  if(abs(bb.y-b.y)>.5){vec4 e=G1(q+d*peso*.8);if(abs(e.y-b.y)>.5)ink=1.;}
  if(i<4){vec4 u=G0(q+d*peso),v=G0(q-d*peso);
   float l=abs(u.w+v.w-2.*a.w)/a.w;
   if(l>.012*max(1.,traco*.35))ink=1.;
   vec4 u2=G0(q+d*peso*.5),v2=G0(q-d*peso*.5);
   if(dot(u2.xyz,v2.xyz)<.62)ink=1.;}
 }
 float cov=max(cheio?1.:0.,ink);
 if(cov<.5){o=vec4(0);return;}
 float hz=0.,gr=0.;
 if(cheio){
  float t=b.x+(vn(p*.02+semente)-.5)*.10+(vn(p*.09)-.5)*.05;
  if(t<preto)ink=1.;
  if(b.w>.5)ink=1.;
  float k=clamp((branco-t)/(branco-preto),0.,1.);
  float c=dot(a.xyz,vec3(.9,1.6,.3))*dobra;
  float qn=floor(a.x*1.6+.5)*.42-floor(a.y*1.3+.5)*.30;
  float an=angulo+qn;
  float l1=linha(p,an,passo,smoothstep(0.,1.,k)*.86,c,1.);
  float l2=linha(p,an+cruz,passo*1.05,clamp(k*1.9-1.,0.,1.)*.62,c,19.);
  hz=max(l1,l2)*step(.02,k);
  gr=b.z>.5&&t>verdeMin?1.:0.;
  if(b.z>.5&&b.z<.75&&t>.86)gr=0.;
 }
 ink=min(ink,1.);
 o=vec4(ink,gr*(1.-ink),hz*(1.-ink),1.);
}`
