// 실제 게임 움직임으로 쌓아서 위치만 저장해요(게임 코드는 읽기만 해요).
import { writeFileSync } from 'node:fs';
const S=new URL('../../../', import.meta.url).href; await import(S+'tests/setup.mjs');
const { themes }=await import(S+'src/themes/index.js'); const { addItem,itemPose }=await import(S+'src/world.js'); const { createGame,update }=await import(S+'src/game.js');
const list=[[10,150,700],[9,400,720],[8,130,520],[7,330,540],[6,460,560],[5,300,440],[4,80,400],[3,200,420],[2,260,400],[1,150,380],[4,430,430],[2,480,400],[1,390,380],[3,350,330]];
const out={}; for(const k of ['tteok','bread']){ const g=createGame(themes[k],()=>.5); for(const [s,x,y] of list) addItem(g.world,s,x,y); for(let i=0;i<360;i++){ g.phase='play'; for(const t of g.world.items)t.over=0; update(g,1/60);} out[k]=g.world.items.map(t=>{const p=itemPose(t);return [t.stage,p.x,p.y,p.angle];}); }
writeFileSync(new URL('pile.js',import.meta.url),'window.PILE='+JSON.stringify(out)); console.log(out.tteok.length,out.bread.length);
