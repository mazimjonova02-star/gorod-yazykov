import {open,U} from './lib.mjs';
const ph=process.argv[2]==='m',shots=process.argv[3]!=='n',stop=process.argv[4]||'';
const{b,p}=await open(ph?{width:390,height:844}:{width:shots?1280:640,height:shots?760:400},()=>localStorage.setItem('gorod-set','{"voice":false}'),ph?{hasTouch:true,isMobile:true}:{});
p.on('requestfailed',r=>console.log('fail',r.url()));p.on('response',r=>r.status()===404&&console.log('404',r.url()));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));
const t0=Date.now(),el=()=>((Date.now()-t0)/1000).toFixed(0);
await p.goto(U+'?t'+'#play2');await p.waitForSelector('#title.ready');await p.evaluate(()=>{__g.still=true;document.getElementById('go').click()});
for(let i=0;i<100&&!(await p.evaluate(()=>!!__g.game));i++)await p.waitForTimeout(200);console.log('loaded',el());
const shot=async n=>{if(!shots)return;await p.evaluate(()=>{__g.still=false;__g.step(.02)});await p.waitForTimeout(500);await p.screenshot({path:`${ph?'m':'d'}_${n}.png`});await p.evaluate(()=>{__g.still=true})};
const A=[['Am I ready','ready'],['go away','away'],["let's fly",'fly'],['i see the river','river'],['i see the bridge','bridge'],['i see the church','church'],['my name is anna','name'],['are you hungry','hungry'],['i have candy','candy'],['look at my wings','wings']];
const say={t_ready:'i am ready',t_away:'go away',t_fly:"let's fly",t_river:'i see the river',t_bridge:'i see the bridge',t_church:'i see the church',t_name:'my name is anna',t_hungry:'are you hungry',t_candy:'i have candy',t_wings:'look at my wings',t_drop:'drop the candy',t_for:'for peter',t_nada:'de nada'};
let last='',n=0,stuck=0,seen={};
while(Date.now()-t0<150000){const s=await p.evaluate(()=>{const g=__g.game.dbg,w=__g.s.want;return{w:w&&w.id||w,wr:!!(document.querySelector('#type.on')),en:document.getElementById('en').textContent,l:document.getElementById('letter').className,g,end:document.getElementById('end').className}});
 if(/on/.test(s.end)){console.log('END',el());await shot('end');break}
 const id=s.w&&({'I am ready':'t_ready','Go away!':'t_away',"Let's fly!":'t_fly','I see the river':'t_river','I see the bridge':'t_bridge','I see the church':'t_church','My name is …':'t_name','Are you hungry?':'t_hungry','I have candy':'t_candy','Look at my wings!':'t_wings','Drop the candy!':'t_drop','For Peter':'t_for','¡De nada!':'t_nada'}[s.w]||s.w);
 if(id){if(!seen[id]){seen[id]=1;console.log(el(),id,s.en);await shot(String(++n).padStart(2,'0')+id)}if(stop===id)break;await p.evaluate(([a,id])=>{if(id==='t_for'){document.getElementById('say').value=a;document.getElementById('type').dispatchEvent(new Event('submit',{cancelable:true}));if(__g.s.want)__g.hear([a],true)}else __g.hear([a]);__g.step(.3)},[say[id],id]);}
 else if(s.l==='on'){await shot('letter');await p.click('#lGo')}
 else if(s.g.target&&!seen.go){await p.evaluate(()=>__g.step(.5));if(!seen.fl){seen.fl=1;await shot('fly')}await p.evaluate(([x,z])=>{__g.game.warp(x,z);__g.step(1)},s.g.target)}
 else if(s.g.zone){const q=s.g.groups.find(q=>!q[2]);await p.evaluate(([x,z])=>{__g.game.warp(x+9,z);__g.step(1.2)},q)}
 else await p.evaluate(()=>__g.step(.5));
 await p.waitForTimeout(10)}
console.log('time',el(),await p.evaluate(()=>JSON.stringify([__g.s,document.getElementById('end').className,document.getElementById('en').textContent])));await b.close();
