const cell=500, cache={};
const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s;});
async function sprites(){ const [a,b]=await Promise.all([load('atlasA.png'),load('atlasB.png')]); const c1=await load('atlasC.png');
 ITEMS.forEach((it,i)=>{ const c=document.createElement('canvas'); c.width=c.height=cell; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(['siru','madeleine','croissant','danpat','cake'].includes(it.id)?c1:i<10?a:b,-(i%5)*cell,-Math.floor(i/5)*cell);
  const d=x.getImageData(0,0,cell,cell).data; let x0=cell,x1=0,y0=cell,y1=0; for(let y=0;y<cell;y++)for(let q=0;q<cell;q++) if(d[(y*cell+q)*4+3]>40){ if(q<x0)x0=q;if(q>x1)x1=q;if(y<y0)y0=y;if(y>y1)y1=y; }
  const o=document.createElement('canvas'); o.width=x1-x0+1; o.height=y1-y0+1; const g=o.getContext('2d'); g.drawImage(c,-x0,-y0); face(g,it.face[0]*o.width,it.face[1]*o.height,it.face[2]*o.width); it.img=o; }); }
// 얼굴: 반짝이는 눈, 볼터치, 웃는 입. s는 두 볼 사이 너비
function face(g,x,y,s){ const ex=s*.27, r=s*.105;
 for(const k of [-1,1]){ const cx=x+k*s*.47, cy=y+s*.13, b=g.createRadialGradient(cx,cy,0,cx,cy,s*.15); b.addColorStop(0,'rgba(255,92,110,.62)'); b.addColorStop(.55,'rgba(255,100,118,.34)'); b.addColorStop(1,'rgba(255,110,125,0)'); g.save(); g.translate(cx,cy); g.scale(1.1,.78); g.translate(-cx,-cy); g.fillStyle=b; g.globalCompositeOperation='source-atop'; g.beginPath(); g.arc(cx,cy,s*.15,0,7); g.fill(); g.restore(); }
 for(const k of [-1,1]){ const cx=x+k*ex; g.save(); g.translate(cx,y);
  g.fillStyle='rgba(255,255,255,.38)'; g.beginPath(); g.ellipse(0,r*.12,r*1.12,r*1.38,0,0,7); g.fill();
  const e=g.createLinearGradient(0,-r*1.25,0,r*1.25); e.addColorStop(0,'#1f100c'); e.addColorStop(.6,'#3a1e16'); e.addColorStop(1,'#7a4632'); g.fillStyle=e; g.beginPath(); g.ellipse(0,0,r,r*1.25,0,0,7); g.fill();
  g.fillStyle='#fff'; g.beginPath(); g.ellipse(-r*.3,-r*.48,r*.4,r*.46,-.3,0,7); g.fill(); g.globalAlpha=.8; g.beginPath(); g.arc(r*.36,r*.5,r*.18,0,7); g.fill(); g.restore(); }
 g.lineCap='round'; g.strokeStyle='#4a251b'; g.lineWidth=s*.034; g.beginPath(); g.moveTo(x-s*.085,y+s*.1); g.quadraticCurveTo(x-s*.045,y+s*.175,x,y+s*.115); g.quadraticCurveTo(x+s*.045,y+s*.175,x+s*.085,y+s*.1); g.stroke(); }
function shadow(g,x,y,w,a=.28){ g.save(); g.translate(x,y); g.scale(1,.16); const s=g.createRadialGradient(0,0,0,0,0,w*.56); s.addColorStop(0,`rgba(90,50,25,${a})`); s.addColorStop(.6,`rgba(90,50,25,${a*.6})`); s.addColorStop(1,'rgba(90,50,25,0)'); g.fillStyle=s; g.beginPath(); g.arc(0,0,w*.56,0,7); g.fill(); g.restore(); }
function rr(g,x,y,w,h,r,f){ g.fillStyle=f; g.beginPath(); g.roundRect(x,y,w,h,r); g.fill(); }
function txt(g,t,x,y,z,c='#5b3d2e',a='center'){ g.font=`700 ${z}px "Malgun Gothic",sans-serif`; g.fillStyle=c; g.textAlign=a; g.textBaseline='middle'; g.fillText(t,x,y); }
