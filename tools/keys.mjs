import {open,U} from './lib.mjs';// честная ходьба клавишами: без телепортации
const LV=+process.argv[2],from=+process.argv[3];const{b,p}=await open({width:1000,height:600},null,{});await p.addInitScript(([n,k])=>{localStorage.setItem('gorod-set','{"voice":false}');localStorage.setItem('gorod',JSON.stringify({done:{1:{}},mid:k?{n,k,notes:[]}:undefined}))},[LV,from]);p.on('console',m=>m.type()==='error'&&console.log('ERR',m.text().slice(0,300)));p.on('pageerror',e=>console.log('PE',e.message));
await p.goto(U+'#play'+LV);await p.waitForSelector('#title.ready');await p.evaluate(()=>{__g.still=true;document.getElementById('go').click()});for(let i=0;i<100&&!(await p.evaluate(()=>!!__g.game));i++)await p.waitForTimeout(200);
const t0=Date.now();let down={},st=0,last='',walk=0;const key=async(k,on)=>{if(!!down[k]!==on){down[k]=on;await p.keyboard[on?'down':'up'](k)}};
while(Date.now()-t0<(+process.env.KT||105)*1000){const s=await p.evaluate(()=>({w:__g.s.want&&(__g.s.want.p||__g.s.want),g:__g.game.dbg,k:(JSON.parse(localStorage.gorod).mid||{}).k||0,end:/on/.test(document.getElementById('end').className)}));
 if(s.end||s.k>from){console.log(LV,from,'OK',((Date.now()-t0)/1000).toFixed(0),'walk',walk.toFixed(0),'stuck',st);break}
 const at=s.g.dig&&!s.w?[Math.max(-.9,Math.min(.9,s.g.dig.l[1])),s.g.dig.l[2]]:s.g.at&&!s.w&&!s.g.left?s.g.at:null;const nr=at&&LV===9&&s.g.zone==='M'&&Math.hypot(at[0]-s.g.x,at[1]-s.g.z)<.8||at&&s.g.zone==='C'&&LV!==14&&Math.hypot(at[0]-s.g.x,at[1]-s.g.z)<(at[0]===3.7?1.75:1.25),dx=at&&!nr?at[0]-s.g.x:0,dz=at&&!nr?(s.g.zone==='C'&&LV!==14&&Math.abs(dx)>1?-599.3:at[1])-s.g.z:0;
 await key('ArrowRight',dx>.15);await key('ArrowLeft',dx<-.15);await key('ArrowDown',dz>.15);await key('ArrowUp',dz<-.15);
 if(s.w&&/^I can run on/.test(s.w))s.w=['I can run on the Moon','I can dance','I can fly very high','I can sleep here'][(globalThis.ac=(globalThis.ac||0)+1)%4];
 if(s.w)await p.evaluate(a=>{const w=/^(bear|bird|lion|fire|under|door|help|Max|moon rocks|gate|wings|On Monday he was in bed\.|I am alive and safe\.|They lived happily ever after\.)$/.test(a);__g.hear([a],w);__g.step(.3)},/…/.test(s.w)&&LV===5&&s.g.wave?'pull down the '+s.g.wave.c[3]+' house':s.w);
 else if(s.g.mir){await p.evaluate(([a,b])=>{const e=(k,t)=>window.dispatchEvent(new KeyboardEvent(t,{code:k})),l=[];if(Math.abs(a)>.03)l.push(a>0?'ArrowRight':'ArrowLeft');if(Math.abs(b)>.03)l.push(b>0?'ArrowDown':'ArrowUp');for(const k of l)e(k,'keydown');__g.step(.05);for(const k of l)e(k,'keyup')},s.g.mir)}
 else if(s.g.left){await key('ArrowUp',false);await p.evaluate(a=>{__g.game.aim(a[0],a[1]);__g.step(.75)},s.g.left[0])}
 else{await p.evaluate(()=>__g.step(.12));if(at){walk+=.12;const c=s.g.x.toFixed(2)+s.g.z.toFixed(2);if(c===last){if(++st%200===0)console.log(LV,from,'stuck at',c,'to',at.join())}last=c}}
 await p.waitForTimeout(2)}
console.log(LV,from,'end',await p.evaluate(()=>JSON.stringify(__g.game.dbg)).then(s=>s.slice(0,130)));await b.close();
