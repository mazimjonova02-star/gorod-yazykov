// Готовые файлы из public/audio играют первыми. Если файла нет, говорит голос браузера.
let ac,out,have={},cur=null,drumT=null;
fetch('audio/manifest.json').then(r=>r.ok?r.json():{}).then(j=>have=j).catch(()=>{});
const syn=window.speechSynthesis;if(syn)syn.getVoices();
const want={radio:[/Daniel|Arthur|Google UK English Male/,'en-GB',.95,.68],farmer:[/Lee|Gordon|Fred|Google UK English Male|Aaron/,'en-AU',.75,.68],hero:[/Samantha|Karen|Ava|Google US English/,'en-US',1.1,.68],spanish:[/M[oó]nica|Paulina|Google español/,'es-ES',1.1,.7]};
function noise(d,f,g,q=1,type='bandpass',t0=0){if(!ac)return;const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);n.buffer=b;const F=ac.createBiquadFilter(),G=ac.createGain();F.type=type;F.frequency.value=f;F.Q.value=q;G.gain.value=g;n.connect(F).connect(G).connect(out);n.start(ac.currentTime+t0)}
function tone(f,d,g,type='sine',t0=0,to=f){if(!ac)return;const o=ac.createOscillator(),G=ac.createGain(),t=ac.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);G.gain.setValueAtTime(.0001,t);G.gain.exponentialRampToValueAtTime(g,t+.02);G.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(G).connect(out);o.start(t);o.stop(t+d+.05)}
export const audio={
 voiced:()=>Object.keys(have).length>0,
 start(){try{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=.8;out.connect(ac.destination);const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<a.length;i++){l=l*.985+(Math.random()*2-1)*.05;a[i]=l}const n=ac.createBufferSource(),F=ac.createBiquadFilter(),G=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();n.buffer=b;n.loop=true;F.type='lowpass';F.frequency.value=420;G.gain.value=.3;lf.frequency.value=.11;lg.gain.value=.14;lf.connect(lg).connect(G.gain);n.connect(F).connect(G).connect(out);n.start();lf.start();setInterval(()=>{if(document.hidden||Math.random()<.4)return;for(let i=0;i<4;i++)tone(4300+Math.random()*250,.035,.012,'sine',i*.06)},1300)}catch(e){}},
 // пока игра слушает, ветер и барабаны почти молчат, иначе они попадают в микрофон
 duck(on){if(ac)out.gain.setTargetAtTime(on?.05:.8,ac.currentTime,.06)},
 hush(){line.n++;if(syn)syn.cancel();if(cur){cur.pause();cur=null}},
 say(id,l,done,slow){this.hush();const tok=line.n;let ok=false;const fin=()=>{if(ok)return;ok=true;if(done)done()};const stop=setTimeout(fin,3000+l[1].length*170);const end=()=>{clearTimeout(stop);if(tok===line.n)fin();else fin()};
  if(l[0]==='radio'){noise(.35,1800,.1,.8);}
  if(have[id]){cur=new Audio('audio/'+id+'.mp3?v='+have[id]);cur.onended=end;cur.playbackRate=slow?.8:1;cur.play().catch(()=>speak(l,end,slow))}else speak(l,end,slow)},
 step(){noise(.09,650+Math.random()*250,.16,.7)},pick(){[523,659,784,1047].forEach((f,i)=>tone(f,.5,.07,'triangle',i*.08))},good(){tone(660,.18,.06,'triangle');tone(990,.3,.06,'triangle',.09)},miss(){tone(300,.25,.05,'triangle',0,220)},click(){noise(.05,2400,.25,2);tone(130,.4,.12,'sawtooth',.03,60)},whoosh(){noise(.3,900,.12,.6)},
 boom(){tone(92,.3,.3,'sine',0,52);tone(88,.3,.26,'sine',.24,50)},patter(){for(let i=0;i<9;i++)noise(.07,420,.18,1,'bandpass',i*.1)},rumble(){for(let i=0;i<26;i++)noise(.12,160+Math.random()*90,.22,1,'lowpass',i*.17)},creak(){tone(210,.9,.05,'sawtooth',0,330);tone(190,.6,.04,'sawtooth',.8,120)},shout(){noise(.45,1200,.2,.5);tone(420,.35,.06,'square',0,210)},
 drums(on){clearInterval(drumT);if(!on)return;let i=0;drumT=setInterval(()=>{if(document.hidden)return;const k=i++%8;if(k===0||k===3||k===6)tone(105,.22,.24,'sine',0,48);if(k%2)noise(.05,3800,.03,1);if(k===4)noise(.14,1100,.09,.7)},170)}
};
function line(){}line.n=0;
function speak(l,end,slow){if(!syn)return;const w=want[l[0]],u=new SpeechSynthesisUtterance(l[1]),vs=syn.getVoices(),lang=w[1].slice(0,2);u.voice=vs.find(v=>w[0].test(v.name)&&v.lang.startsWith(lang))||vs.find(v=>v.lang.replace('_','-')===w[1])||null;u.lang=u.voice?u.voice.lang:w[1];u.pitch=w[2];u.rate=slow?.5:w[3];u.onend=end;u.onerror=end;syn.speak(u)}
