import { TABELA } from '../materials/tintas.glsl'
// NANQUIM 3D. Passagem 1: geometria → normal, distância, oclusão, curvatura, peça, matéria. Passagem 2 (ecrã): contorno de pena, luz,
// matéria e hachura, uma única vez por píxel. A hachura é calculada na posição do mundo: fica presa à superfície e não desliza com a câmara.
const RUIDO = /* glsl */ `uniform highp sampler3D uR3;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn3(vec3 p){return textureLod(uR3,p/64.,0.).r;}
float vn(vec2 p){return textureLod(uR3,vec3(p,7.5)/64.,0.).r;}
float fb3(vec3 p){return vn3(p)*.6+vn3(p*2.3+7.)*.28+vn3(p*5.1+3.)*.12;}`
const TRACOS = /* glsl */ `
// o período duplica por oitavas conforme a distância: densidade constante no papel, traço agarrado ao objecto
float estria(float f,float fw,float px,float w,float s){float l=log2(max(px*fw,1e-7)),L=floor(l),r=l-L,P=exp2(L);float x=f/P+(vn(vec2(f/P*.13+s,s))-.5)*.5;float i=floor(x),a=abs(fract(x)-.5)*2.,aa=2.2*fw/P;
 float par=mod(i,2.);w*=mix(1.+r*.35,1.-r,par);w*=.74+.5*h21(vec2(i,s));return smoothstep(1.-w-aa,1.-w+aa,a)*step(.03,w);}
float ponto(vec2 u,float fw,float px,float k){float l=log2(max(px*fw,1e-7)),L=floor(l),r=l-L,P=exp2(L);vec2 q=mat2(.866,-.5,.5,.866)*u/P;vec2 i=floor(q);float par=max(mod(i.x,2.),mod(i.y,2.));float R=sqrt(clamp(k,0.,1.))*.72*mix(1.+r*.5,1.-r,par);float aa=1.1*fw/P;return smoothstep(R+aa,R-aa,length(fract(q)-.5))*step(.04,R);}
float cantaria(vec2 u,float fw){float l=floor(u.y);u.x+=mod(l,2.)*.5+h21(vec2(l,3.))*.24;vec2 f=fract(u);float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y));float n=vn(vec2(floor(u.x),l)*3.7+u*1.3);return smoothstep(.055+fw,.03,e)*step(.46,n)*smoothstep(.5,.2,fw);}
float telhas(vec2 u,float fw){float l=floor(u.y);u.x+=mod(l,2.)*.5;vec2 f=fract(u);float y=f.y-.35*abs(f.x-.5);return smoothstep(.09+fw,.05,abs(y-.12))*step(.34,vn(u*.8))*smoothstep(.6,.25,fw);}`
const UNI = /* glsl */ `precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uLuz,uCam;uniform float uPonto,uAmb,uForca,uPasso,uPreto,uNevoa,uNevoa0,uReb,uTexe,uTempo,uLig,uBias,uDens,uQueda,uPx;uniform mat4 uSM,uObjV;uniform sampler2D uST;uniform vec4 uExtra;`
// corpo comum: recebe vP (mundo), vQ (superfície), g (normal), vA (oclusão, curvatura), m, vD, dX/dY (mundo por píxel) → pre, h, vd
const CORPO = (extra: string, fim: string) => /* glsl */ `
 vec3 n=g;vec4 A=MA[m],B=MB[m],C=MC[m];vec3 v=normalize(uCam-vP);float pw=length(vec2(length(dX),length(dY)))*.7071;
 float am=A.z*smoothstep(.9,.25,pw*B.w);if(am>.01){vec3 q=vQ*B.w;float e=.35,c=fb3(q);vec3 d=vec3(fb3(q+vec3(e,0,0)),fb3(q+vec3(0,e,0)),fb3(q+vec3(0,0,e)))-c;n=normalize(n-(d-n*dot(d,n))*am*4.2);}
 vec3 L=uPonto>.5?normalize(uLuz-vP):normalize(uLuz);float d=max(dot(n,L),0.),sh=1.;
 if(d>0.){vec4 s=uSM*vec4(vP+g*uBias,1.);vec3 c=s.xyz/s.w*.5+.5;if(s.w>0.&&c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.){float b=uPonto>.5?.0006:.0012;vec2 px=1.3/vec2(textureSize(uST,0));sh=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)-.5,float(i>>1)-.5);sh+=step(c.z-b,textureLod(uST,c.xy+o*px,0.).r)*.25;}sh=smoothstep(.3,.7,sh);}}
 float ao=vA.x,cu=(vA.y-.5)*2.,luz=d*sh;if(uPonto>.5){float qd=length(uLuz-vP)/uQueda;luz/=1.+qd*qd;}
 float t=uAmb*(.35+.65*ao)+uForca*luz*mix(.62,1.,ao)+uReb*(.5+.5*dot(n,normalize(vec3(-L.x,.15,L.z*.2+.25))))*ao;
 t*=mix(.55,1.,smoothstep(.05,.75,ao));
 // metal: horizonte escuro e brilho recortado, como se pinta cromado em quadrinhos
 float es=0.;if(A.y>.01){vec3 r=reflect(-v,n);float hz=r.y+.18*sin(r.x*3.1+r.z*2.);float fx=smoothstep(-.26,-.10,hz)*smoothstep(.17,.03,hz);t+=A.y*(.10*smoothstep(.16,.42,hz)*ao-.16*fx*(1.-.5*luz));es=pow(max(dot(r,L),0.),34.)*sh;t+=A.y*es*1.1;}
 // desgaste: arestas convexas clareiam em pedaços; cavidades juntam tinta
 if(abs(cu)>.08){float gs=smoothstep(.12,.5,cu)*A.w*smoothstep(.34,.6,fb3(vQ*B.w*1.7+4.));t+=gs*.5*(.35+luz);t-=smoothstep(.10,.5,-cu)*.28;}
 float tx=0.;vec3 an=abs(g);vec2 u=an.y>an.x&&an.y>an.z?vQ.xz:(an.x>an.z?vQ.zy:vQ.xy);int pd=int(C.y+.5);
 if(pd==1){vec2 w=u*vec2(1.,2.)*uTexe;tx=cantaria(w,pw*uTexe*2.);t+=(h21(floor(w+vec2(mod(floor(w.y),2.)*.5,0.)))-.5)*.16;}
 else if(pd==2)tx=telhas(vec2((an.x>an.z?vQ.z:vQ.x)*uTexe*3.4,vQ.y*uTexe*2.8),pw*uTexe*3.);
 else if(pd==3){float q=vn(vec2(u.x*.7,u.y*13.)*uTexe);float w=fract(u.y*uTexe*4.+vn(u*vec2(.6,1.6)*uTexe)*2.2);tx=smoothstep(.10,.05,w)*step(.42,q)*smoothstep(.4,.1,pw*uTexe*4.);}
 else if(pd==4)t+=.20*sin(vQ.y*uTexe*3.+fb3(vQ*uTexe*.4)*9.)*step(an.y,.75);
 float nv=uNevoa*smoothstep(uNevoa0,uNevoa0*3.2,vD);if(m==5)t+=.16+.10*ao;if(m==6)t+=.16+.14*ao;
 ${extra}
 float pre=0.,h=0.,vd=0.;
 if(m==14)pre=1.;else if(m==18)pre=0.;else if(m==13)vd=uLig;
 else{
  // 6 níveis: preto · denso · cruzado · traço · papel · brilho
  float k=clamp((B.y-t)/(B.y-uPreto),0.,1.)*(1.-nv*.9),q=k*4.,fq=floor(q),kk=mix(k,(fq+smoothstep(.30,.70,q-fq))*.25,.72);
  float fp=clamp(fwidth(t),.0015,.05);pre=smoothstep(fp,-fp,t-uPreto)*(1.-nv);float px=uPasso*B.x;
  if(k>.03&&pre<.99){
   if(B.z>.5)h=ponto(u,pw,px*.9,kk*.62*uDens);
   else{
    vec3 D1=C.x<.5?vec3(.520,.800,.300):(C.x<1.5?vec3(.896,.219,.378):vec3(.101,.982,.160)),D2=C.x<.5?vec3(.751,-.421,.511):(C.x<1.5?vec3(.252,.202,-.946):vec3(.792,.297,.515));
    vec3 Da=length(D1-g*dot(D1,g))>.45?D1:D2,Db=normalize(cross(Da,vec3(.31,.27,.91)));if(length(Db-g*dot(Db,g))<.4)Db=normalize(cross(Da,g+.01));
    float fwa=max(length(vec2(dot(dX,Da),dot(dY,Da))),pw*.18),fwb=max(length(vec2(dot(dX,Db),dot(dY,Db))),pw*.18);
    h=estria(dot(vQ,Da),fwa,px,smoothstep(0.,1.,kk)*.90*A.x*uDens,1.);if(kk>.47)h=max(h,estria(dot(vQ,Db),fwb,px*1.06,clamp(kk*2.-.95,0.,1.)*.66*A.x*uDens,9.));}}
  tx*=1.-smoothstep(.72,.95,t)*step(.45,vn(u*3.*uTexe));pre=max(pre,tx*(1.-nv)*.95);
  vd=m==5||m==16?smoothstep(uPreto*.7,uPreto*.7+.03,t)*(1.-smoothstep(1.34,1.37,t)):0.;
  if(m==7){h=0.;vec2 w=u*uTexe*vec2(1.6,1.1),f=fract(w);float e=h21(floor(w)+7.);vd=step(.60,e)*uLig;pre=step(e,.12);pre=max(pre,smoothstep(.07,.045,min(min(f.x,1.-f.x),min(f.y,1.-f.y)*1.3))*smoothstep(.5,.2,pw*uTexe*2.));}
  if(A.y>.5&&es>.55)h=pre=0.;
 }
 ${fim}
 vd*=1.-pre;`
export const V_GEO = (dec = '', curva = '') => /* glsl */ `in vec4 _tinta;out vec3 vP,vQ,vN;out float vD;out vec2 vA;flat out ivec2 vI;uniform vec4 uVento;uniform float uTempo;${dec}
void main(){vec3 q=position;int m=int(_tinta.w+.5);
 if(m==5){float q0=max(uVento.y-q.y,0.);q.z+=uVento.x*q0*(sin(q.y*1.1+uTempo*1.1+q.x*.6+q.z*.35)+.4*sin(q.y*2.7-uTempo*1.9+q.x*1.7));q.x+=uVento.x*.3*q0*sin(q.y*.8+uTempo*.8+q.z);}
 vec3 no=normal;${curva}
 vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;vQ=position;vN=mat3(modelMatrix)*no;vA=_tinta.xy/255.;vI=ivec2(int(_tinta.z+.5),m);vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}`
const SAIDA = 'in vec3 vP,vQ,vN;in float vD;in vec2 vA;flat in ivec2 vI;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;'
// recorte: condição de descarte (vidro soprado)
export const F_GEO = (recorte = '') => /* glsl */ `precision highp float;precision highp int;uniform vec3 uCam;${SAIDA}
void main(){vec3 g=normalize(vN);if(!gl_FrontFacing)g=-g;int m=vI.y;${recorte ? `{vec3 v=normalize(uCam-vP);${recorte}}` : ''}o0=vec4(g,vD);o1=vec4(vA,vec2(vI)/255.);o2=vec4(0.);}`
// peças com impressão própria (a revista): a tinta é resolvida já na geometria e segue em o2
export const F_GEO_IMPRESSA = (dec: string, fim: string) => /* glsl */ `${UNI}${RUIDO}${TABELA}${TRACOS}${dec}${SAIDA}
void main(){vec3 g=normalize(vN);if(!gl_FrontFacing)g=-g;int m=clamp(vI.y,1,18);vec3 dX=dFdx(vQ),dY=dFdy(vQ);${CORPO('', fim)}
 o0=vec4(g,vD);o1=vec4(vA,vec2(vI)/255.);o2=vec4(pre,vd,h,1.);}`
export const V_TELA = 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
export const F_IMPRIMIR = (extra = '', impressa = false) => /* glsl */ `${UNI}
in vec2 vUv;out vec4 o;uniform sampler2D g0,g1,g2,gz;uniform vec2 res;uniform float uTraco,uRef;uniform mat4 uInv;uniform vec3 uDir,uCima,uFrente;
${RUIDO}${TABELA}${TRACOS}
vec4 N(vec2 p){return texelFetch(g0,ivec2(clamp(p,vec2(0.),res-1.)),0);}vec4 K(vec2 p){return texelFetch(g1,ivec2(clamp(p,vec2(0.),res-1.)),0);}
void main(){
 vec2 p=vUv*res,s=p/uTraco;vec2 w=vec2(vn(s*.035+3.),vn(s*.035+31.))*2.-1.,w2=vec2(vn(s*.22+5.),vn(s*.22+51.))*2.-1.;
 vec2 q0=p+(w*.75+w2*.32)*uTraco;vec4 a=N(q0),b=K(q0);bool ch=b.w>.002;
 float dist=ch?a.w:uRef,per=clamp(pow(uRef/max(dist,.01),.55),.34,1.25),pe=uTraco*per*(.62+.8*vn(s*.05+9.));
 // hierarquia do contorno: silhueta > divisões de peças > vincos
 float ink=0.;
 for(int i=0;i<8;i++){float t=float(i)*.785398;vec2 d=vec2(cos(t),sin(t)),x=q0+d*pe*1.25;vec4 e=N(x);bool c=e.w>0.;
  if(c!=ch){ink+=.5;continue;}if(!ch)continue;
  if(e.w<a.w*.93||a.w<e.w*.93){if(e.w>a.w)ink+=.34;}
  else if((i&1)==0){if(abs(K(q0+d*pe*.62).z-b.z)>.002)ink+=.5;if(i<4)ink+=smoothstep(.62,.35,dot(N(q0+d*pe*.45).xyz,N(q0-d*pe*.45).xyz))*.7;}}
 ink=smoothstep(.30,.62,ink);if(!ch){o=vec4(ink,0.,0.,ink);return;}
 if(ink>.995){o=vec4(1.,0.,0.,1.);return;}
 ${impressa ? 'vec4 im=texelFetch(g2,ivec2(clamp(q0,vec2(0.),res-1.)),0);if(im.a>.5){float R=max(ink,im.r);o=vec4(R,im.g*(1.-R),im.b*(1.-R),1.);return;}' : ''}
 ivec2 iq=ivec2(clamp(q0,vec2(0.),res-1.));vec2 uvq=(vec2(iq)+.5)/res;vec3 raio=normalize(uFrente+uDir*(uvq.x*2.-1.)+uCima*(uvq.y*2.-1.));
 vec4 ph=uInv*vec4(uvq*2.-1.,texelFetch(gz,iq,0).r*2.-1.,1.);vec3 vP=ph.xyz/ph.w,vQ=vP,g=normalize(a.xyz);float vD=a.w;vec2 vA=b.xy;int m=clamp(int(b.w*255.+.5),1,18);
 // quanto mundo cabe num píxel desta superfície (analítico: sem falhas nas silhuetas)
 float gv=dot(g,raio);gv=(gv<0.?-1.:1.)*max(abs(gv),.06);vec3 pX=normalize(uDir)*vD*uPx,pY=normalize(uCima)*vD*uPx,dX=pX-raio*dot(pX,g)/gv,dY=pY-raio*dot(pY,g)/gv;
 ${CORPO(extra, '')}
 float R=max(ink,pre);o=vec4(R,vd*(1.-R),h*(1.-R),1.);}`
export const V_SOMBRA = 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
export const F_SOMBRA = 'precision highp float;out vec4 o;void main(){o=vec4(gl_FragCoord.z);}'
