import { RUIDO } from './nanquim.js'
export const BASE = /* glsl */ `
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 d=p-a,e=b-a;return length(d-e*clamp(dot(d,e)/dot(e,e),0.,1.))-r;}
float cone2(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 d=p-a,e=b-a;float h=clamp(dot(d,e)/dot(e,e),0.,1.);return length(d-e*h)-mix(r1,r2,h);}
float cil(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}
// ids: 1 máscara 2 interior/escuro 3 capuz/capa(verde) 4 armadura 5 fecho 6 rebites 7 túnica verde 8 pedra
// ---- máscara: a cabeça mede ~2 de altura, olha para +z
vec2 mascara(vec3 p){
 vec3 q=p;q.x=abs(q.x);
 float j=1.-.20*smoothstep(-.25,-1.05,q.y)-.05*smoothstep(.3,1.,q.y);
 vec3 e=q;e.x/=j;
 float d=ell(e-vec3(0,0,-.05),vec3(.71,1.06,.86))*.8;
 d=smax(d,dot(q-vec3(.0,-.25,.62),normalize(vec3(.66,-.06,.75)))-.135,.05);     // plano da face
 d=smax(d,dot(q-vec3(0,.2,.70),normalize(vec3(.26,.38,.89)))-.080,.06);          // testa
 // arcada severa: desce para o centro
 vec3 b=q-vec3(.30,.262,.655);b.xy*=rot(-.24);b.xz*=rot(-.42);
 float ar=box(b,vec3(.37,.085,.13),.035);ar=max(ar,-(q.y-.12));ar=smax(ar,ell(e-vec3(0,0,-.02),vec3(.735,1.1,.93)),.05);
 d=smin(d,ar,.09);
 // maçã do rosto: relevo largo sob o olho
 vec3 m=q-vec3(.36,-.165,.53);m.xy*=rot(-.38);m.xz*=rot(-.62);
 float mc=smax(ell(m-vec3(0,0,-.055),vec3(.34,.12,.12)),ell(e-vec3(0,0,-.03),vec3(.725,1.1,.90)),.06);d=smin(d,mc,.20);
 d=smin(d,box(q-vec3(.33,-.60,.40),vec3(.20,.24,.10),.08),.14);                   // mandíbula
 // nariz em cunha
 vec3 n=q-vec3(0,-.03,.72);float nw=mix(.050,.135,smoothstep(.26,-.24,n.y));
 float nz=max(max(q.x*.86+n.z*.5-nw*.98,-n.y-.25-.12*n.z),n.y-.27);
 nz=max(nz,n.z-.15-.13*smoothstep(.3,-.24,n.y));nz=max(nz,-n.z-.3);
 d=smin(d,nz,.04);
 // queixo
 d=smin(d,box(q-vec3(0,-.84,.47),vec3(.23,.12,.15),.08),.16);
 // olhos: recortes rectos, cortados pela arcada
 vec3 o=q-vec3(.292,.085,.7);o.xy*=rot(-.13);
 float ol=max(abs(o.x)-.165,abs(o.y+.01)-.082+.10*max(-o.x,0.));ol=max(ol,-o.z-.6);
 d=smax(d,-ol,.02);
 // boca: grelha
 vec3 g=q-vec3(0,-.535,.62);
 float bo=max(abs(g.x)-.245-.10*g.y,abs(g.y)-.080);
 d=smax(d,-max(bo,-g.z-.16),.02);
 float ju=abs(q.y-.60-.16*q.x)-.010;d=max(d,-max(ju,-(d+.022)));
 float jm=abs((q.x-.47)*.95+(q.y+.45)*.30)-.010;if(q.y<-.27&&q.y>-1.02)d=max(d,-max(jm,-(d+.022)));
 vec2 r=vec2(d,1.);
 float bx=mod(q.x+.037,.074)-.037;float ba=max(max(abs(bx)-.017,abs(g.y)-.09),abs(q.z-.535)-.05);ba=max(ba,q.x-.25);
 r=un(r,vec2(ba,1.));
 r=un(r,vec2(ell(q-vec3(0,0,-.14),vec3(.58,.92,.70)),2.));
 return r;
}
vec3 RB[11]=vec3[11](vec3(.10,.74,0),vec3(.32,.76,0),vec3(.50,.72,0),vec3(.615,.46,0),vec3(.655,.20,0),vec3(.655,-.05,0),vec3(.63,-.30,0),vec3(.575,-.55,0),vec3(.34,-.86,0),vec3(.36,-.40,0),vec3(.12,-.40,0));
vec2 rebites(vec3 p,vec2 r){vec3 q=p;q.x=abs(q.x);
 if(r.x<.12&&p.z>0.)for(int i=0;i<10;i++){vec2 c=RB[i].xy;float l=length(q.xy-c);if(l<.07){float s=length(vec3(q.xy-c,r.x*1.15))-.027;if(s<r.x)r=vec2(max(s,-.03),6.);}}
 return r;}
float dobras(vec3 p,float f,float s){float a=atan(p.x,p.z+.2);return sin(a*f+sin(p.y*1.3+s)*1.1+s)*.5+.5*sin(a*f*1.93+p.y*.7+s*2.);}
// capuz: casca aberta à frente, bico suave
float capuz(vec3 p){
 vec3 q=p-vec3(0,.10,-.20);
 q.y-=.10*smoothstep(.2,-1.,q.z);
 float f=dobras(p,7.,1.3)*.035*smoothstep(.9,-.6,p.z)+.02*sin(p.y*9.+p.x*4.)*smoothstep(.4,-.8,p.z);
 float d=ell(q,vec3(1.04,1.36,1.14))+f;
 float ab=ell(p-vec3(0,-.06,.62),vec3(.84,1.20,1.16));
 float in_=ell(q-vec3(0,-.03,.10),vec3(.90,1.22,1.08));
 d=smax(d,-in_,.05);
 d=smax(d,-ab,.10);
 d=smax(d,-(q.y+1.12),.1);
 return d;}
`
export const FORMAS = {
  mascara: `vec2 map(vec3 p){vec2 r=rebites(p,mascara(p));return r;}`,
  busto: `
vec2 map(vec3 p){
 vec2 r=rebites(p,mascara(p));
 r=un(r,vec2(capuz(p),3.));
 // capa: ombros largos que caem
 vec3 q=p-vec3(0,-2.55,-.32);
 float a=atan(q.x,q.z);
 float fo=(sin(a*9.+sin(q.y*1.1)*.9)+.6*sin(a*17.+q.y*1.7+1.))*.055*smoothstep(1.3,-.6,q.y);
 float om=ell(q-vec3(0,-1.6,-.05),vec3(2.75,2.75,1.36))*.72;
 float tr=ell(q-vec3(0,.72,.02),vec3(1.28,.86,.98))*.8;
 float ca=smin(om,tr,.75)+fo;
 // gola: rolo de pano em volta do pescoço
 vec3 g=p-vec3(0,-1.28,.04);g.yz*=rot(-.34);
 float an=length(vec2(length(g.xz*vec2(.92,1.))-.80,(g.y+.05)*.9))-.20-.035*sin(atan(g.x,g.z)*11.+g.y*5.);
 ca=smin(ca,an,.12);
 // abertura da frente mostra a armadura
 float ab=max(abs(p.x)-(.24+.30*smoothstep(-1.55,-3.9,p.y)),-(p.z-.2));ab=max(ab,p.y+1.60);
 ca=smax(ca,-ab,.07);
 r=un(r,vec2(ca,3.));
 // peito
 float pe=ell(p-vec3(0,-3.6,-.18),vec3(1.35,2.25,1.16))*.75;
 float jn=abs(mod(p.y+.45*abs(p.x),.62)-.31)-.016;pe=max(pe,-max(jn,-(pe+.03)));
 r=un(r,vec2(pe,4.));
 // fechos de ouro
 vec3 f=p;f.x=abs(f.x);f-=vec3(.66,-1.74,1.02);f.yz*=rot(.55);f.xz*=rot(-.42);
 float d1=cil(f,.27,.07)-.02;d1=max(d1,-(cil(f-vec3(0,0,.1),.19,.05)));
 float d2=cil(f-vec3(0,0,.045),.09,.05)-.02;
 r=un(r,vec2(min(d1,d2),5.));
 vec3 k=p-vec3(0,-1.94+.22*p.x*p.x,1.17-.18*p.x*p.x);float cx=mod(k.x+.055,.11)-.055;
 float co=length(vec2(length(vec2(cx,k.y*1.25))-.045,k.z))-.017;co=max(co,abs(p.x)-.44);
 r=un(r,vec2(co*.7,5.));
 return r;}`,
  // figura de pé, vista por trás: só pano e vento
  costas: `
vec2 map(vec3 p){
 vec3 h=p-vec3(0,2.62,0);vec2 r=vec2(1e3,3.);
 vec3 q=h*1.9;float c=ell(q-vec3(0,.05,0),vec3(.98,1.26,1.06))/1.9;
 float y=clamp((2.2-p.y)/4.6,0.,1.);
 float vento=.55*y*y;vec3 k=p;k.x-=vento*.9;k.z+=.12*sin(p.y*1.4);
 float a=atan(k.x,k.z);
 float R=mix(.62,1.26,pow(y,.75));
 float fo=(sin(a*8.+p.y*.45)+.55*sin(a*15.-p.y*.8+1.7))*.085*smoothstep(.02,.5,y);
 float om=ell(p-vec3(0,1.72,0),vec3(1.06,.62,.60));
 float co=(length(k.xz*vec2(1.,1.32))-R+fo)*.7;co=max(co,p.y-1.9);co=max(co,-p.y-2.42-.18*sin(a*4.)-.25*k.x);
 float d=smin(smin(om,co,.35),c,.28);
 return vec2(d,3.);}`,
  // manopla fechada
  manopla: `
vec2 map(vec3 p){
 vec2 r=vec2(1e3,4.);
 vec3 q=p-vec3(0,-1.35,0);
 float br=cone2(q,vec3(0,-1.5,0),vec3(0,.55,0),.62,.44);
 for(int i=0;i<4;i++){float y=-1.35+float(i)*.5;br=min(br,max(cone2(q,vec3(0,-1.5,0),vec3(0,.55,0),.69,.51),abs(q.y-y)-.06));}
 r=un(r,vec2(br,4.));
 float pa=box(p-vec3(0,-.42,0),vec3(.50,.44,.27),.12);r=un(r,vec2(pa,4.));
 for(int i=0;i<4;i++){float x=-.375+float(i)*.25;float s=1.-.07*abs(float(i)-1.4);
  vec3 a=vec3(x,.02,.06),b=vec3(x*1.03,.30*s,.30),c=vec3(x,.06,.58),d=vec3(x*.96,-.26,.44);
  float f=min(min(cap(p,a,b,.128),cap(p,b,c,.120)),cap(p,c,d,.108));
  float j=min(length(p-b)-.150,length(p-c)-.138);
  r=un(r,vec2(min(f,j),4.));}
 vec3 t1=vec3(.52,-.42,.18),t2=vec3(.42,-.22,.58),t3=vec3(.06,-.14,.70);
 r=un(r,vec2(min(min(cap(p,t1,t2,.142),cap(p,t2,t3,.120)),length(p-t2)-.158),4.));
 vec3 c=p-vec3(0,-.50,-.29);r=un(r,vec2(cil(c,.17,.05)-.02,5.));
 return r;}`,
  // soberano sentado, visto de frente e de baixo
  sentado: `
vec2 map(vec3 p){
 vec2 r=vec2(1e3,3.);
 vec3 h=(p-vec3(0,2.72,.10))*2.15;h.yz*=rot(-.10);
 if(length(h)<2.6){vec2 m=rebites(h,mascara(h));r=un(r,vec2(m.x/2.15,m.y));r=un(r,vec2(capuz(h)/2.15,3.));}
 // tronco
 float t=smin(ell(p-vec3(0,1.52,-.02),vec3(.80,.66,.46)),ell(p-vec3(0,.72,0),vec3(.60,.75,.42)),.3);
 float sa=max(p.y-.75,0.);
 r=un(r,vec2(t,7.));
 float ci=max(ell(p-vec3(0,.62,.02),vec3(.68,.95,.50)),abs(p.y-.62)-.10);r=un(r,vec2(ci,5.));
 vec3 q=p;q.x=abs(q.x);
 // saia
 float sk=cone2(p,vec3(0,.45,.1),vec3(0,.05,.75),.60,.66);vec3 k=q-vec3(.0,-.30,1.05);
 float pano=box(k,vec3(.50,.75,.06),.04)+.03*sin(p.x*16.);r=un(r,vec2(smin(sk,pano,.25),7.));
 // braço direito apoiado no trono; o esquerdo ergue o punho ao queixo
 bool e=p.x>0.;
 vec3 om=vec3(.86,1.78,0),ct=e?vec3(1.22,.98,.30):vec3(1.24,.96,.28),pu=e?vec3(.50,1.98,.72):vec3(1.20,.86,1.05);
 float ar=min(cone2(q,om,ct,.25,.20),cone2(q,ct,pu,.215,.165));
 for(int i=1;i<4;i++){vec3 c=mix(ct,pu,float(i)*.25);ar=min(ar,length((q-c)*vec3(1.,1.3,1.))-.222+.012*float(i));}
 r=un(r,vec2(ar,4.));
 r=un(r,vec2(length(q-ct)-.27,4.));
 r=un(r,vec2(ell(q-om-vec3(.02,.06,0),vec3(.40,.34,.38)),4.));
 float mao=e?box(q-pu-vec3(-.05,.18,.02),vec3(.17,.17,.15),.08):box(q-pu-vec3(0,-.02,.18),vec3(.17,.09,.22),.06);
 for(int i=0;i<4;i++){float x=-.12+float(i)*.08;mao=min(mao,e?cap(q,pu+vec3(-.05+x,.34,.06),pu+vec3(-.05+x,.20,.22),.05):cap(q,pu+vec3(x,.0,.34),pu+vec3(x*1.1,-.16,.46),.045));}
 r=un(r,vec2(mao,4.));
 // pernas
 vec3 an=vec3(.40,.22,.35),jo=vec3(.62,.30,1.42),pe=vec3(.66,-1.52,1.30);
 float pn=min(cone2(q,an,jo,.32,.27),cone2(q,jo,pe,.27,.20));
 pn=min(pn,cone2(q,mix(jo,pe,.16),mix(jo,pe,.72),.335,.225));pn=min(pn,length((q-mix(jo,pe,.86))*vec3(1,1.6,1))-.25);
 pn=min(pn,ell(q-jo-vec3(0,.02,.04),vec3(.33,.36,.35)));pn=min(pn,box(q-pe-vec3(0,-.10,.18),vec3(.20,.14,.40),.08));
 r=un(r,vec2(pn*.9,4.));
 // capa: cai dos ombros e abre no chão
 float y=clamp((2.1-p.y)/3.8,0.,1.);
 float fo=(sin(p.x*7.+p.y*.8)+.5*sin(p.x*15.-p.y))*.06*smoothstep(.0,.4,y);
 float cp=box(p-vec3(0,.10,-.46-.10*y),vec3(1.12+.75*y*y,2.0,.10),.08)+fo;
 float cl=smin(cp,ell(q-vec3(.52,2.0,-.12),vec3(.56,.30,.50)),.25);
 float ch=ell(q-vec3(1.25,-1.72,.62),vec3(.95,.16,.95))+fo*.8;
 r=un(r,vec2(smin(cl,ch,.35)*.8,3.));
 vec3 f=q-vec3(.44,2.0,.40);r=un(r,vec2(cil(f,.135,.05)-.02,5.));
 return r;}`,
}
export const SDF = (forma, extra) => /* glsl */ `precision highp float;
in vec2 vUv;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform vec2 res,desvio;uniform vec3 cam,alvo,luz;uniform float fov,amb,forca;
${RUIDO}${BASE}${FORMAS[forma]}
vec3 nor(vec3 p){vec2 e=vec2(.0016,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
void main(){
 vec2 u=(vUv*2.-1.)*vec2(res.x/res.y,1.)+desvio;
 vec3 f=normalize(alvo-cam),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
 vec3 d=normalize(f+(u.x*r+u.y*up)*tan(radians(fov)*.5));
 float t=max(0.,length(cam-alvo)-9.);vec2 h;bool ok=false;
 for(int i=0;i<220;i++){h=map(cam+d*t);if(h.x<.0007*t*.3+.0004){ok=true;break;}t+=h.x*.72;if(t>60.)break;}
 if(!ok){o0=vec4(0,0,1,60);o1=vec4(0);return;}
 vec3 p=cam+d*t,n=nor(p);
 float s=1.,k=.03;for(int i=0;i<70;i++){float q=map(p+n*.012+luz*k).x;if(q<.002){s=0.;break;}k+=clamp(q*.8,.012,.25);if(k>9.)break;}
 float ao=0.;for(int i=1;i<6;i++){float l=float(i)*.07;ao+=(l-map(p+n*l).x)/float(i);}ao=clamp(1.-ao*2.1,0.,1.);
 float id=h.y,df=max(dot(n,luz),0.);
 float to=amb+forca*df*s;
 vec3 v=-d;float es=pow(max(dot(reflect(-luz,n),v),0.),24.)*s;
 bool metal=id==1.||id==4.||id==5.||id==6.;
 if(metal){to+=es*.6;to+=.20*pow(1.-max(dot(n,v),0.),3.);          // recorte de luz fria na aresta
  to+=.16*max(dot(n,normalize(vec3(-luz.x,.15,.35))),0.);}
 to*=mix(.35,1.,ao);
 float lin=0.;
 ${extra}
 if(id==2.)to=0.;
 float verde=id==3.||id==7.?1.:0.;
 vec3 nv=vec3(dot(n,r),dot(n,up),-dot(n,f));
 o0=vec4(nv,t);o1=vec4(to,id==6.?1.:id,verde,lin);
}`
