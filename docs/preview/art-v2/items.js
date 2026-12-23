// 떡·빵 3D 모양(SDF). 가로 반지름을 약 1로 둬요. w: 게임 속 가로 크기, cam: [내려보기, 옆보기, 기울기, 보이는 범위]
// face: [가운데 x, y(0~1), 크기(가로 대비)]
window.ITEMS = [
{ id:'gyeongdan', set:'떡', name:'경단', w:36, cam:[.35,0,0,1.15], face:[0.5,0.55,0.66], gl:`
vec2 map(vec3 p){ float d=length(p*vec3(1,1.05,1))-.9; if(d<.2) d-=.05*grain(p*11.); return vec2(d*.75,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ m.a=mix(C(0xE9B94F),C(0xFFE39A),grain(p*11.)); m.a=mix(m.a,C(0xC98F35),.35*fbm(p*4.)); m.g=.08; m.s=.35; }`},
{ id:'kkultteok', set:'떡', name:'꿀떡', w:50, cam:[.4,0,0,1.15], face:[0.5,0.6,0.62], gl:`
vec2 map(vec3 p){ float a=atan(p.z,p.x), r=length(p.xz); float d=bun(p,vec3(1,.86,1),.62);
 d+=.13*exp(-r*r*16.)*step(0.,p.y); d+=.035*cos(a*7.)*exp(-pow((r-.28)*5.,2.))*step(0.,p.y); return vec2(d*.8,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ m.a=mix(C(0xFF9DB8),C(0xFFC4D2),smoothstep(-.6,.8,p.y)); m.g=.95; m.s=.75; }`},
{ id:'songpyeon', set:'떡', name:'송편', w:76, cam:[.22,0,0,1.15], face:[0.5,0.64,0.5], gl:`
vec2 map(vec3 p){ p.y+=.16*p.x*p.x; float d=ell(p-vec3(0,-.1,0),vec3(.97,.46,.5)); float k=.5+.5*cos(p.x*19.);
 float e=ell(p-vec3(0,.12,0),vec3(.9,.47+.035*k,.12+.05*k)); return vec2(smin(d,e,.13)*.75,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ m.a=mix(C(0x9CCB82),C(0xC6E6AE),smoothstep(-.5,.6,p.y+.16*p.x*p.x)); m.a*=1.-.3*smoothstep(.3,.12,vor(p*8.).x); m.g=.75; m.s=.65; }`},
{ id:'injeolmi', set:'떡', name:'인절미', w:66, cam:[.5,.0,0,1.3], face:[0.5,0.64,0.62], gl:`
vec2 map(vec3 p){ vec3 q=p; q.xz*=1.+.07*q.y; q.y+=.05*dot(p.xz,p.xz); float d=box(q,vec3(.92,.6,.75),.26); d-=.04*fbm(p*3.); if(d<.15) d-=.045*grain(p*11.); return vec2(d*.7,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ float k=fbm(p*3.2+4.); m.a=mix(C(0xD59F52),C(0xF0CC8A),grain(p*11.)); m.a=mix(m.a,C(0xFFF3DA),smoothstep(.56,.72,k)*.75); m.g=.05; m.s=.4; }`},
{ id:'garaetteok', set:'떡', name:'가래떡', w:140, cam:[.3,.36,-.115,1.12], face:[0.46,0.48,0.3], gl:`
vec2 map(vec3 p){ p.y-=.015*sin(p.x*3.); float r=.29+.008*sin(p.x*9.); vec2 q=vec2(length(p.yz)-r+.07,abs(p.x)-.95+.07); float d=min(max(q.x,q.y),0.)+length(max(q,0.))-.07; return vec2(d*.9,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ m.a=mix(C(0xE4D5BE),C(0xF6EFE2),smoothstep(-.32,.22,p.y)); m.a=mix(m.a,C(0xE6D3B4),smoothstep(.6,.95,abs(n.x))*.7); m.g=.9; m.s=.8; }`},
{ id:'chapssal', set:'떡', name:'찹쌀떡', w:94, cam:[.33,0,0,1.15], face:[0.5,0.6,0.54], gl:`
vec2 map(vec3 p){ float d=bun(p,vec3(1,.95,1),.7); d-=.03*fbm(p*2.2)+.006*vn(p*40.); return vec2(d*.85,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ float k=fbm(p*3.+2.); m.a=mix(C(0xFFC9A6),C(0xFFE0CC),smoothstep(-.7,.6,p.y)); m.a=mix(m.a,C(0xFBF1EA),clamp(smoothstep(.2,1.,p.y+k*.7-.2)*.75+.22*vn(p*30.),0.,1.)); m.g=.08; m.s=.8; }`},
{ id:'baram', set:'떡', name:'바람떡', w:152, cam:[.22,0,0,1.12], face:[0.5,0.66,0.38], gl:`
vec2 map(vec3 p){ p.y+=.55; vec3 q=p; float a=atan(p.x,p.y); float r=length(p.xy*vec2(1,.88)); 
 float d=ell(p,vec3(.86,1.0,.52)); float th=.055; float cr=.045*cos(a*26.)*smoothstep(.75,.95,r);
 vec2 e=vec2(r-.97-.02*cos(a*26.),abs(p.z-cr)-th); float f=min(max(e.x,e.y),0.)+length(max(e,0.))-.03; d=smin(d,f,.09); d=smax(d,-p.y-.0,.14); return vec2(d*.7,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ m.a=mix(C(0xBBA3E4),C(0xDCCBF7),smoothstep(-.6,.5,p.y)); m.g=.85; m.s=.65; }`},
{ id:'ssuk', set:'떡', name:'쑥떡', w:172, cam:[.38,0,0,1.12], face:[0.5,0.64,0.38], gl:`
float flower(vec3 p){ vec2 q=(p.xz-vec2(0,.22))*vec2(1,1.15); float r=length(q),a=atan(q.y,q.x); float pet=.19+.09*cos(a*8.); return smoothstep(.03,0.,abs(r-pet)-.012)+smoothstep(.02,0.,abs(r-.06)-.012)+smoothstep(.025,0.,abs(r-.38)-.014); }
vec2 map(vec3 p){ float d=ell(p,vec3(1,.62,.8)); d=smax(d,-p.y-.48,.12); d=smax(d,p.y-.5,.14); d-=.012*fbm(p*5.); if(p.y>.1&&d<.1) d+=.035*flower(p); return vec2(d*.75,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ m.a=mix(C(0x5F9450),C(0x93C078),smoothstep(-.5,.6,p.y)); float f=vn(p*vec3(9,34,22)); m.a=mix(m.a,C(0x2F5B2B),smoothstep(.7,.9,f)*.6); m.a=mix(m.a,C(0xB9D896),smoothstep(.74,.88,vn(p*vec3(26,11,20)+7.))*.5); if(p.y>.1) m.a*=1.-.3*clamp(flower(p),0.,1.); m.g=.6; m.s=.45; }`},
{ id:'baekseolgi', set:'떡', name:'백설기', w:164, cam:[.42,0,0,1.22], face:[0.47,0.64,0.42], gl:`
float bean(vec3 p){ float d=9.; vec3 B[8]; B[0]=vec3(-.62,.62,.12);B[1]=vec3(-.2,.63,-.18);B[2]=vec3(.25,.62,.2);B[3]=vec3(.66,.62,-.1);B[4]=vec3(-.72,.18,.62);B[5]=vec3(.62,.3,.62);B[6]=vec3(-.3,.62,.35);B[7]=vec3(.78,-.32,.62);
 for(int i=0;i<8;i++){ vec3 q=p-B[i]; float a=float(i)*1.7; if(i==4||i==5||i==7) q.xy=rot(a)*q.xy; else q.xz=rot(a)*q.xz; float e=ell(q,vec3(.15,.095,.1)); if(e<d){d=e; gid=float(i);} } return d; }
vec2 map(vec3 p){ float d=box(p,vec3(.98,.62,.62),.13); if(d<.15) d-=.03*fbm(p*7.)+.022*grain(p*16.); d*=.75; float b=bean(p); return b<d?vec2(b,1.):vec2(d,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ if(id>.5){ bean(p); float k=mod(gid,3.); m.a=k<.5?C(0x7A2F35):k<1.5?C(0xF0A92E):C(0x6E9B45); m.g=.8; m.s=.25; return; } m.a=mix(C(0xF3E6CB),C(0xFFFCF3),grain(p*16.)*.7+.3); m.g=.03; m.s=.5; }`},
{ id:'siru', set:'떡', name:'시루떡', w:226, cam:[.4,0,0,1.2], face:[0.5,0.72,0.34], gl:`
float lay(float y){ return max(max(smoothstep(.4,.44,y),smoothstep(-.36,-.4,y)),1.-smoothstep(.055,.085,abs(y-.24))); }
vec2 map(vec3 p){ float d=box(p,vec3(.98,.52,.55),.1); if(d<.2){ float w=.012*fbm(p*4.); float l=lay(p.y+.03*vn(p*6.)); d-=l*(.02+.06*grain(p*12.))+(1.-l)*(.016*grain(p*20.))+w; } return vec2(d*.62,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ float l=lay(p.y+.03*vn(p*6.)); float g=grain(p*12.); vec3 r=mix(C(0x4A1F1C),C(0x8E4B40),g); r=mix(r,C(0xC98F78),smoothstep(.62,.85,vn(p*9.+5.))*.35); vec3 w=mix(C(0xF2E3C8),C(0xFFF8E9),grain(p*20.)); m.a=mix(w,r,l); m.g=.12*l; m.s=mix(.5,.15,l); }`},

{ id:'geonppang', set:'빵', name:'건빵', w:40, cam:[.25,0,0,1.12], face:[0.5,0.6,0.64], gl:`
vec2 map(vec3 p){ float d=box(p,vec3(.95,.74,.42),.3); d-=.05*(1.-p.x*p.x)*(1.-p.y*p.y); vec2 q=vec2(abs(p.x)-.34,p.y-.36); d=smax(d,.075-length(q)+step(p.z,0.),.07); return vec2(d*.8,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ float k=fbm(p*4.); vec2 q=vec2(abs(p.x)-.34,p.y-.36); m.a=bake(.12+.33*smoothstep(.45,1.,length(p.xy*vec2(1,1.25)))+.25*k); m.a=mix(m.a,C(0x9A5E2A),smoothstep(.16,.06,length(q))*.7); m.g=.2; m.s=.3; }`},
{ id:'choux', set:'빵', name:'슈크림', w:50, cam:[.25,0,0,1.15], face:[0.5,0.44,0.6], gl:`
vec2 map(vec3 p){ float lump=.09*fbm(p*3.); float a=atan(p.z,p.x); float t=ell(p-vec3(0,.12,0),vec3(.98,.74,.98)); t=smax(t,-p.y-.02,.1)-lump; if(t<.12) t+=.035*smoothstep(.16,.0,crack(p*3.4)); 
 float b=ell(p-vec3(0,-.32,0),vec3(.9,.5,.9)); b=smax(b,p.y+.28,.08)-lump*.6; float c=ell(p-vec3(0,-.15,0),vec3(.93+.045*cos(a*12.+p.y*9.),.2,.93+.045*cos(a*12.+p.y*9.)));
 vec2 r=vec2(t*.7,0.); if(b*.8<r.x) r=vec2(b*.8,1.); if(c*.7<r.x) r=vec2(c*.7,2.); return r; }
void mat(vec3 p,float id,vec3 n,inout M m){ if(id>1.5){ m.a=C(0xFFF6D8); m.g=.5; m.s=.7; return; } m.a=bake(.36+.3*fbm(p*3.)-.12*smoothstep(.14,0.,crack(p*3.4))); if(id<.5) m.a=mix(m.a,C(0xFFFFFF),smoothstep(.45,.95,p.y+.45*vn(p*9.)-.05)*.9); m.g=.2; m.s=.35; }`},
{ id:'madeleine', set:'빵', name:'마들렌', w:70, cam:[.16,0,0,1.12], face:[.5,.56,.52], gl:`
vec2 fan(vec3 p){ vec2 q=p.xy+vec2(0,.86); return vec2(atan(q.x,q.y),length(q)); }
float rib(float a){ return abs(cos(a*7.6)); }
vec2 map(vec3 p){ vec2 f=fan(p); float edge=1.56+.075*(rib(f.x)-.4); float r=f.y*mix(1.,1.32,smoothstep(.45,1.35,abs(f.x))); vec2 e=vec2(r-edge+.3,abs(p.z)-.3*sqrt(max(1.-pow(r/1.62,3.),.03))); float body=ell(vec3(p.x,p.y-.02,p.z),vec3(.96,.86,.5)); float d=smax(body,r-edge,.14); d-=.06*(rib(f.x)-.5)*smoothstep(.35,.95,f.y); d=smax(d,-p.y-.76,.1); return vec2(d*.6,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ vec2 f=fan(p); float k=rib(f.x); m.a=bake(.2+.5*smoothstep(1.05,1.62,f.y)+.12*fbm(p*4.)+.2*(1.-k)*smoothstep(.3,.8,f.y)); m.a=mix(m.a,C(0xFFD05A),.28); m.g=.5; m.s=.45; }`},
{ id:'croissant', set:'빵', name:'크루아상', w:104, cam:[.2,0,0,1.12], face:[0.5,0.3,0.34], gl:`
float seg(float a){ return fract(abs(a)/.46+.5); }
vec2 map(vec3 p){ p.y+=.42; float a=clamp(atan(p.x,p.y),-1.75,1.75); float k=abs(a)/1.75; float r=mix(.44,.14,pow(k,1.25)); float s=seg(a); r+=(.12*sqrt(1.-s)-.05)*(1.-.4*k)*smoothstep(0.,.1,s); vec3 c=vec3(sin(a)*.78,cos(a)*.74,0); float d=length((p-c)*vec3(1,1,.95))-r; if(d<.1) d-=.0025*sin(s*28.)+.014*fbm(p*7.); return vec2(d*.55,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ p.y+=.42; float a=atan(p.x,p.y); float s=seg(a); m.a=bake(.3+.42*(1.-s)+.3*fbm(p*6.)-.035*sin(s*28.)-.25*smoothstep(.75,1.,s)); m.g=.6; m.s=.3; }`},
{ id:'baguette', set:'빵', name:'바게트', w:166, cam:[.35,0,0,1.1], face:[0.5,0.6,0.26], gl:`
float cutf(vec3 p){ float q=p.x+.45*p.z; float c=abs(mod(q+.2,.4)-.2); float reg=smoothstep(.02,.1,p.y)*smoothstep(.86,.72,abs(p.x)); return smoothstep(.1,.045,c)*reg; }
vec2 map(vec3 p){ float x=abs(p.x); float r=.29*sqrt(max(1.-pow(x/1.06,5.),.02)); vec3 q=p; q.x=max(x-.78,0.); float d=length(vec3(q.x*1.,p.yz))-mix(.3,.27,x); d=smax(d,-p.y-.22,.08); if(d<.15){ float c=cutf(p); d+=.035*c-.03*c*(1.-c)*4.*.5-.014*fbm(p*9.); } return vec2(d*.7,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ float c=cutf(p); m.a=bake(.62+.35*fbm(p*5.)-.25*smoothstep(0.,-.25,p.y)); m.a=mix(m.a,C(0xFFE2A8),c*.92); m.a=mix(m.a,C(0xFFF6E6),smoothstep(.45,.9,fbm(p*14.)+.3*n.y-.1)*.4); m.g=.25; m.s=.3; }`},
{ id:'danpat', set:'빵', name:'단팥빵', w:104, cam:[.42,0,0,1.15], face:[0.5,0.62,0.52], gl:`
float ses(vec3 p){ float d=9.; for(int i=0;i<14;i++){ float f=float(i); float r=.06+.105*sqrt(f), a=f*2.4; vec3 c=vec3(cos(a)*r,0,sin(a)*r*.9+.18); c.y=.86*sqrt(1.-dot(c.xz,c.xz))-.025; vec3 q=p-c; q.xz=rot(f*1.9)*q.xz; d=min(d,ell(q,vec3(.085,.045,.05))); } return d; }
vec2 map(vec3 p){ float d=bun(p,vec3(1,.86,1),.62)-.012*fbm(p*3.); float s=p.y>.4?ses(p):9.; return s<d*.85?vec2(s,1.):vec2(d*.85,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ if(id>.5){ m.a=C(0xFFEFC9); m.g=.3; m.s=.4; return; } m.a=bake(.28+.55*smoothstep(-.6,.35,p.y)+.14*fbm(p*3.)); m.g=.68; m.s=.25; }`},
{ id:'donut', set:'빵', name:'도넛', w:124, cam:[.3,0,0,1.12], face:[0.5,0.8,0.35], gl:`
vec2 map(vec3 p){ float a=atan(p.y,p.x), R=.63; vec2 q=vec2(length(p.xy)-R,p.z); float d=length(q)-.33-.008*fbm(p*5.); float e=.1+.06*sin(a*5.+.6)+.035*sin(a*9.+2.); float i=smax(length(q)-.37,e-p.z,.07);
 vec2 r=vec2(d*.9,0.); if(i*.8<r.x) r=vec2(i*.8,1.); if(i<.2&&p.z>0.){ for(int k=0;k<2;k++){ float N=k==0?13.:10.; float s=6.2832/N; float id=floor(a/s); float h=hash(vec3(id,float(k)*7.,3.)); float ca=(id+.5+.3*(h-.5))*s; float ph=k==0?1.1-.2*h:2.05+.2*h; float rr=R+.375*cos(ph); vec3 c=vec3(cos(ca)*rr,sin(ca)*rr,.375*sin(ph)); vec3 u=p-c; u.xy=rot(h*17.)*u.xy; if(k==0&&sin(ca)<-.62) continue; u.x-=clamp(u.x,-.05,.05); float sd=length(u)-.03; if(sd<r.x){ r=vec2(sd,2.+h);} } } return r; }
void mat(vec3 p,float id,vec3 n,inout M m){ if(id>=2.){ float h=fract((id-2.)*7.); m.a=h<.2?C(0xFFFFFF):h<.4?C(0xFFD84D):h<.6?C(0x6FD3C7):h<.8?C(0x8E9BFF):C(0xFF5C7A); m.g=.7; m.s=.2; return; } if(id>.5){ m.a=C(0xFF8FB3); m.g=1.; m.s=.4; return; } m.a=bake(.42+.2*fbm(p*4.)); m.g=.2; m.s=.3; }`},
{ id:'toast', set:'빵', name:'식빵', w:138, cam:[.3,.0,0,1.2], face:[0.5,0.6,0.48], gl:`
float t2(vec2 p){ vec2 q=abs(p-vec2(0,-.15))-vec2(.72,.66)+.14; float d=min(max(q.x,q.y),0.)+length(max(q,0.))-.14; float c=length((vec2(abs(p.x),p.y)-vec2(.44,.42))*vec2(.92,1.12))-.44; return smin(d,smin(c,length((p-vec2(0,.36))*vec2(.8,1.))-.42,.1),.1); }
vec2 map(vec3 p){ float a=t2(p.xy); vec2 w=vec2(a+.07,abs(p.z)-.36+.07); float d=min(max(w.x,w.y),0.)+length(max(w,0.))-.07; if(p.z>.2&&a<-.1&&d<.1) d+=.022*smoothstep(.3,.1,vor(p*vec3(7.,7.,4.)).x)+.02*smoothstep(-.09,-.16,a); d-=.006*fbm(p*8.); return vec2(d*.8,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ float a=t2(p.xy); float f=smoothstep(-.075,-.125,a+.02*vn(p*7.))*step(.2,p.z); vec3 cr=bake(.62+.25*fbm(p*4.)+.12*p.y); vec3 cb=mix(C(0xFBE3B4),C(0xFFF5DC),fbm(p*5.)); cb=mix(cb,C(0xE9C98E),smoothstep(.34,.1,vor(p*vec3(7.,7.,4.)).x)*.6); m.a=mix(cr,cb,f); m.g=mix(.4,.03,f); m.s=mix(.25,.55,f); }`},
{ id:'melon', set:'빵', name:'멜론빵', w:178, cam:[.33,0,0,1.12], face:[0.5,0.64,0.38], gl:`
float gr(vec3 p){ vec2 q=vec2(atan(p.x,max(p.z,.0)+.55),p.y*1.05-.25*p.z); float s=2.1; float a=abs(fract((q.x+q.y)*s)-.5), b=abs(fract((q.x-q.y)*s)-.5); return smoothstep(.13,.0,.5-max(a,b)); }
vec2 map(vec3 p){ float d=bun(p,vec3(1,.98,.95),.42); float t=smoothstep(-.34,-.26,p.y); d-=.035*t; if(d<.15) d+=t*(.05*gr(p)-.018*grain(p*18.)); return vec2(d*.65,0.); }
void mat(vec3 p,float id,vec3 n,inout M m){ float t=smoothstep(-.33,-.28,p.y); vec3 g=mix(C(0xB7D568),C(0xE2F0A0),smoothstep(-.4,.8,p.y)); g=mix(g,C(0x8FB446),gr(p)*.65); g=mix(g,C(0xFFFFF0),smoothstep(.7,.95,grain(p*18.))*.55); m.a=mix(bake(.45),g,t); m.g=.15; m.s=.35; }`},
{ id:'cake', set:'빵', name:'케이크', w:220, cam:[.34,0,0,1.2], face:[0.5,0.8,0.32], gl:`
float berry(vec3 p){ float q=1.+.55*smoothstep(-.1,.3,p.y); return ell(p*vec3(q,1,q),vec3(.2,.24,.2)); }
vec3 bq(vec3 p){ float i=clamp(floor(p.x/.6+.5),-1.,1.); return p-vec3(i*.6,.6,.1); }
vec2 map(vec3 p){ float d=box(p-vec3(0,-.1,0),vec3(.94,.5,.5),.07); if(d<.1) d+=.02*smoothstep(.32,.1,vor(p*9.).x); vec2 r=vec2(d*.8,0.);
 float mid=box(p-vec3(0,.02,0),vec3(.965,.075+.012*sin(p.x*21.),.53),.05); if(mid<r.x) r=vec2(mid,1.);
 float e=.23+.07*sin(p.x*9.+1.)+.03*sin(p.x*17.)+.05*sin(p.z*11.); float c=smax(box(p-vec3(0,-.05,0),vec3(.99,.5,.55),.13),e-p.y,.06); if(c*.75<r.x) r=vec2(c*.75,1.);
 vec3 b=bq(p); float a=atan(b.z,b.x); float w=length(b.xz); float s=ell(b+vec3(0,.13,0),vec3(.27+.03*cos(a*8.),.13,.27+.03*cos(a*8.))); if(s*.7<r.x) r=vec2(s*.7,1.);
 float f=berry(b-vec3(0,.05,0)); if(f*.6<r.x) r=vec2(f*.6,2.);
 float sx=clamp(floor(p.x/.31+.5),-2.,2.); float sl=ell(p-vec3(sx*.31,.02,.53),vec3(.095,.07,.05)); if(sl<r.x) r=vec2(sl,3.); return r; }
void mat(vec3 p,float id,vec3 n,inout M m){ if(id>2.5){ m.a=mix(C(0xFFC2BC),C(0xF2415A),smoothstep(.2,.8,length((p.xy-vec2(floor(p.x/.31+.5)*.31,.02))*vec2(10.,14.)))); m.g=.6; m.s=.5; return; }
 if(id>1.5){ vec3 b=bq(p)-vec3(0,.05,0); float a=atan(b.z,b.x); vec2 g=vec2(a*2.6+floor(b.y*11.)*.5,b.y*11.); vec2 u=fract(g)-.5; m.a=mix(C(0xE8203F),C(0xFF5A5F),smoothstep(-.1,.25,b.y)); m.a=mix(m.a,C(0xFFE27A),smoothstep(.2,.12,length(u*vec2(1.5,.9)))); m.g=1.; m.s=.35; return; }
 if(id>.5){ m.a=C(0xFFFAF2); m.g=.35; m.s=.7; return; } m.a=mix(C(0xF3C879),C(0xFFE2A2),fbm(p*6.)); m.a=mix(m.a,C(0xD9A255),smoothstep(.32,.1,vor(p*9.).x)*.6); m.g=.03; m.s=.45; }`},
];
