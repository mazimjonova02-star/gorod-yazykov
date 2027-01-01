// залипание клавиш и прерванные реплики, настоящие клавиши, уровень 4, город
import {open,U} from './lib.mjs';const{b,p}=await open({width:900,height:560},null,{});
await p.addInitScript(()=>{localStorage.setItem('gorod',JSON.stringify({done:{1:{}},mid:{n:4,k:1,notes:[]}}))});
await p.goto(U+'#play4');await p.waitForSelector('#title.ready');await p.click('#go');for(let i=0;i<150&&!(await p.evaluate(()=>window.__g&&!!__g.game));i++)await p.waitForTimeout(200);
await p.evaluate(()=>{__g.still=true});const st=t=>p.evaluate(t=>{for(let i=0;i<t*20;i++)__g.step(.05)},t),pos=()=>p.evaluate(()=>{const d=__g.game.dbg;return[+d.x.toFixed(2),+d.z.toFixed(2)]}),W=()=>p.evaluate(()=>__g.s.want);
const moved=async n=>{const a=await pos();await st(.5);const c=await pos(),d=Math.hypot(a[0]-c[0],a[1]-c[1]);console.log(n,d.toFixed(2));return d};
let t0=Date.now();for(let i=0;i<400;i++){const w=await W();if(w)await p.evaluate(a=>{__g.hear([a],true)},w);await st(.3);if((await p.evaluate(()=>__g.game.dbg.at&&__g.game.dbg.z<-100)))break;if(i%4===0)await p.keyboard.press('KeyR');if(i%4===2)await p.keyboard.press('Space');await p.waitForTimeout(120)}console.log('город через',((Date.now()-t0)/1000).toFixed(1),'с при нажатиях R и пробела');
await p.evaluate(()=>{const s=document.getElementById('micSel');s.hidden=false;s.innerHTML='<option>a</option><option>b</option>'});
await p.keyboard.down('ArrowUp');await moved('стрелка держится: идёт');await p.evaluate(()=>document.getElementById('micSel').focus());await moved('фокус в меню микрофона: стоит');await p.keyboard.up('ArrowUp');
await p.keyboard.down('ArrowDown');await moved('меню в фокусе, нажата стрелка: идёт');await p.keyboard.up('ArrowDown');await moved('отпущена: стоит');
await p.keyboard.down('KeyW');await p.keyboard.down('Meta');await moved('Cmd при ходьбе: стоит');await p.keyboard.up('Meta');await p.keyboard.up('KeyW');
await p.keyboard.press('Enter');await p.keyboard.down('ArrowUp');await moved('открыто поле текста, стрелка: идёт');await p.keyboard.up('ArrowUp');
await p.keyboard.down('KeyS');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await moved('ушли в другое окно: стоит');await p.keyboard.up('KeyS');
// к первому стражнику, пойман, поле открыто, ответ голосом
await p.evaluate(()=>{const g=__g.game;g.warp(0,-150)});for(let i=0;i<300&&!(await W());i++){await st(.1);await p.waitForTimeout(60)}await p.screenshot({path:'/tmp/r/caught.png'});console.log('пойман, вопрос:',await W());
await p.keyboard.press('Enter');await p.keyboard.down('KeyW');await st(.8);await p.keyboard.up('KeyW');await p.evaluate(()=>__g.hear([__g.s.want]));for(let i=0;i<100;i++){await st(.1);await p.waitForTimeout(50);if(await p.evaluate(()=>!document.querySelector('#prompt.on')&&!document.querySelector('#type.on'))&&i>60)break}
await p.keyboard.down('KeyS');const d=await moved('после ответа голосом с открытым полем: идёт');await p.keyboard.up('KeyS');await moved('отпущено: стоит');await b.close();
