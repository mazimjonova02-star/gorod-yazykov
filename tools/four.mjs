import {open,U} from './lib.mjs';
const LV=+(process.env.LV||3),from=+process.argv[2]||0,ph=process.argv[3]==='m',shots=process.argv[4]!=='n',until=+(process.argv[5]||from+1),T='/tmp/r/L'+LV+(ph?'m':'t')+from+'_';
const{b,p}=await open(ph?{width:390,height:844}:{width:1000,height:600},null,ph?{hasTouch:true,isMobile:true}:{});
await p.addInitScript(([f,LV])=>{localStorage.setItem('gorod-set','{"voice":false}');localStorage.setItem('gorod',JSON.stringify({done:{1:{}},mid:f?{n:LV,k:f,notes:[['bread','хлеб','','u_bread']]}:undefined}))},[from,LV]);
p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));const t0=Date.now(),el=()=>((Date.now()-t0)/1000).toFixed(0);
await p.goto(U+'#play'+LV+'');await p.waitForSelector('#title.ready');await p.evaluate(()=>{__g.still=true;document.getElementById('go').click()});
for(let i=0;i<100&&!(await p.evaluate(()=>!!__g.game));i++)await p.waitForTimeout(200);
let n=0;const shot=async l=>{if(!shots)return;await p.evaluate(()=>{__g.still=false;__g.step(.02)});await p.waitForTimeout(450);await p.screenshot({path:T+String(++n).padStart(2,'0')+l.replace(/\W/g,'')+'.png'});await p.evaluate(()=>{__g.still=true})};
const say={'My name is …':'my name is anna'};let prev='',cnt={};
while(Date.now()-t0<+(process.env.TL||150)*1000){const s=await p.evaluate(()=>{const w=__g.s.want;return{w:w&&(w.p||w),en:document.getElementById('en').textContent,g:__g.game.dbg,k:(JSON.parse(localStorage.gorod).mid||{}).k||0,end:/on/.test(document.getElementById('end').className)}});
 if(process.env.DBG)console.log(JSON.stringify(s.g),await p.evaluate(()=>JSON.stringify(__g.game.cam.position)));if(s.end){console.log(from,'END',el());await shot('end');break}if(until>from&&s.k>=until&&until<3){console.log(from,'mark',s.k,el());await p.evaluate(()=>__g.step(1));await shot('mark');break}
 if(s.w){if(s.w+s.en!==prev){prev=s.w+s.en;console.log(from,el(),s.w,'|',s.en);await p.evaluate(()=>__g.step(.8));await shot(s.w)}await p.evaluate(([a,LV])=>{if(a==="We want bread"||LV===4&&/^(bear|bird|lion)$/.test(a)){document.getElementById("say").value=a;document.getElementById("say").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));document.getElementById("type").dispatchEvent(new Event("submit",{cancelable:true,bubbles:true}));if(__g.s.want)__g.hear([a],true)}else __g.hear([a],true);__g.step(.3)},[s.w,LV])}
 else if(s.g.left){await p.evaluate(a=>{__g.game.aim(a[0],a[1]);__g.step(.75)},s.g.left[0]);if(!cnt[s.g.left.length+s.en])cnt[s.g.left.length+s.en]=1;if(s.g.left.length===2&&!cnt['z'+s.en])await shot('sky')}
 else if(s.g.at){await p.evaluate(()=>__g.step(1));if(!cnt[s.g.at]){cnt[s.g.at]=1;await shot('walk')}await p.evaluate(([x,z])=>{const d=__g.game.dbg;const dx=x-d.x,dz=z-d.z,l=Math.hypot(dx,dz),s=Math.min(3,l);__g.game.warp(d.x+dx/(l||1)*s,d.z+dz/(l||1)*s);__g.step(.4)},s.g.at)}
 else await p.evaluate(()=>__g.step(.45));await p.waitForTimeout(4)}
console.log(from,'done',el(),await p.evaluate(()=>JSON.stringify([__g.game.dbg,__g.s,document.getElementById('en').textContent])));await b.close();
