// проходит уровни 16+: node run.mjs уровень часть d|m [n без кадров]; кадр на каждую новую реплику
globalThis.idl=0;
import {open,U} from './lib.mjs';
const LV=+process.argv[2],from=+process.argv[3],ph=process.argv[4]==='m',shots=process.argv[5]!=='n';
const{b,p}=await open(ph?{width:390,height:844}:{width:1000,height:600},null,ph?{hasTouch:true,isMobile:true}:{});
await p.addInitScript(([f,n])=>{localStorage.setItem('gorod-set','{"voice":false}');localStorage.setItem('gorod',JSON.stringify({done:{1:{}},mid:f?{n,k:f,notes:[]}:undefined}))},[from,LV]);
p.on('console',m=>m.type()==='error'&&console.log('CONS',m.text().slice(0,400)));const t0=Date.now(),el=()=>((Date.now()-t0)/1000)|0;
await p.goto(U+'#play'+LV);await p.waitForSelector('#title.ready');await p.evaluate(()=>{__g.still=true;document.getElementById('go').click()});
for(let i=0;i<150&&!(await p.evaluate(()=>!!__g.game));i++)await p.waitForTimeout(200);
let n=0,prev='',gk=0,wt=0;const shot=async()=>{if(!shots)return;await p.evaluate(()=>{__g.still=false;__g.step(.02)});await p.waitForTimeout(130);await p.screenshot({path:`/tmp/r/${LV}_${from}${ph?'m':'d'}${String(++n).padStart(2,'0')}.png`});await p.evaluate(()=>{__g.still=true})};
while(el()<(+process.env.TL||170)){const s=await p.evaluate(()=>{const g=__g.s;return{w:g.want,wr:g.write,en:document.getElementById('en').textContent,on:/on/.test(document.getElementById('sub').className),g:__g.game.dbg,k:(JSON.parse(localStorage.gorod).mid||{}).k||0,end:/on/.test(document.getElementById('end').className),pg:/page/.test(document.getElementById('letter').className)&&!/mini/.test(document.getElementById('letter').className)}});
 if(s.end){console.log(from,'END',el());await shot();break}if(s.k>from){console.log(from,'mark',s.k,el());break}
 if(s.pg){await shot();await p.evaluate(()=>{document.getElementById('lGo').click();__g.step(.3)});continue}
 if(s.on&&s.en!==prev){prev=s.en;await p.evaluate(()=>__g.step(1.6));await shot();continue}
 if(s.w){wt++;if(wt>14){console.log('STUCK',s.w);break}if(process.env.ALT&&globalThis.pw!==s.w){globalThis.pw=s.w;wt=0;await p.evaluate(()=>{__g.hear(['purple bananas'],true);__g.step(.4)});continue}await p.evaluate(([a,w])=>{__g.hear([a],true);if(w)document.getElementById('type').classList.remove('on');__g.step(.3)},[s.w,s.wr]);continue}wt=0;
 if(s.g.keys){if(++gk%(+process.env.G||45)===8)await shot();await p.evaluate(()=>{for(let i=0;i<5;i++){const k=__g.game.dbg.keys;if(!k)break;const f=(t)=>k.forEach(c=>window.dispatchEvent(new KeyboardEvent(t,{code:c})));f('keydown');for(let j=0;j<3;j++)__g.step(1/30);f('keyup')}})}
 else if(s.g.at&&process.env.KEYS){const g=s.g,dx=g.at[0]-g.x,dz=g.at[1]-g.z,k=[];if(Math.abs(dx)>.25)k.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dz)>.25)k.push(dz>0?'ArrowDown':'ArrowUp');globalThis.wk=(globalThis.wk||0)+1;if(globalThis.wk>400){console.log('STUCK WALK',JSON.stringify(g));break}await p.evaluate(k=>{const f=t=>k.forEach(c=>window.dispatchEvent(new KeyboardEvent(t,{code:c})));f('keydown');__g.step(.2);f('keyup')},k)}
 else if(s.g.at){await p.evaluate(([x,z])=>{const d=__g.game.dbg,dx=x-d.x,dz=z-d.z,l=Math.hypot(dx,dz)||1,q=Math.min(3,l);__g.game.warp(d.x+dx/l*q,d.z+dz/l*q);__g.step(.4)},s.g.at)}
 else{await p.evaluate(()=>__g.step(.45));if(process.env.IDLE&&++globalThis.idl%(+process.env.IDLE)===0)await shot()}await p.waitForTimeout(4)}
console.log(from,'done',el(),'shots',n,await p.evaluate(()=>JSON.stringify([__g.game.dbg,__g.s,document.getElementById('en').textContent])).then(x=>x.slice(0,300)));await b.close();
