// Уши игры: микрофон включается один раз, дальше игра сама слышит, когда человек начал и закончил говорить.
const RATE=16000;
export function createEars({onState,onLevel,onText,busy,calm=()=>false}){
 let w=null,ready=false,failed=false,pct=0,ctx=null,stream=null,node=null,on=false,starting=null,id=0,out=0,seq=0;
 let floor=.004,pre=[],buf=[],talk=false,quiet=0,loud=0,len=0,lastPart=0,silent=0,peak=0,device='';
 function load(){if(w||failed)return;try{w=new Worker('ears.js?v=6')}catch(e){failed=true;return onState('fail')}
  w.onerror=()=>{failed=true;w=null;onState('fail')};
  w.onmessage=e=>{const m=e.data;if(m.k==='load'){pct=m.v;if(on)onState('load',pct)}else if(m.k==='ready'){ready=true;if(on)onState('listen')}else if(m.k==='fail'){console.warn('ears',m.v);failed=true;onState('fail')}else{out--;const f=m.id.final;if(m.id.seq===seq||f)onText(m.t,f,m.id.sec)}}}
 function send(a,final){const n=a.reduce((s,b)=>s+b.length,0),pcm=new Float32Array(n+3200);let o=1600,mx=0;for(const b of a){pcm.set(b,o);o+=b.length;for(const v of b)mx=Math.max(mx,Math.abs(v))}if(mx>0){const g=Math.min(30,.7/mx);for(let i=0;i<pcm.length;i++)pcm[i]*=g}out++;w.postMessage({id:{n:++id,seq,final,sec:n/RATE},pcm},[pcm.buffer])}
 function drop(){talk=false;buf=[];pre=[];len=quiet=loud=0;seq++}
 function block(b){let s=0;for(const v of b)s+=v*v;const r=Math.sqrt(s/b.length),dt=b.length/RATE;peak=Math.max(peak,r);
  if(busy()){if(talk||pre.length)drop();onLevel(0,false);silent=0;peak=0;return}
  const th=Math.max(floor*2.6,.0035);onLevel(Math.min(1,Math.pow(r/.12,.6)),talk);
  if(!talk){floor+=(r-floor)*(r<floor?.2:.012);floor=Math.min(.03,Math.max(.0004,floor));pre.push(b);if(pre.length>12)pre.shift();loud=r>th?loud+dt:0;silent+=dt;if(silent>6){if(peak<.0006)onState('dead');silent=0;peak=0}
   if(loud>.06){talk=true;buf=pre;pre=[];len=buf.length*dt;quiet=0;lastPart=0;seq++;silent=0}return}
  buf.push(b);len+=dt;quiet=r<th*.8?quiet+dt:0;
  /* в свободной речи ждём дольше и режем длинную фразу только на паузе */const c=calm();if(quiet>(c?.85:.55)||len>(c?14:8)||c&&len>7&&quiet>.2){const a=buf,ok=len-quiet>.18;talk=false;buf=[];pre=[];loud=0;if(ok){send(a,true);onState('think')}return}
  if(ready&&!out&&len>.7&&len-lastPart>.45){lastPart=len;send(buf,false)}}
 async function open(){stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:device?{exact:device}:undefined,channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  ctx=new AudioContext({sampleRate:RATE});await ctx.resume();const u=URL.createObjectURL(new Blob(["registerProcessor('cap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(512);this.n=0}process(i){const c=i[0][0];if(c)for(const v of c){this.b[this.n++]=v;if(this.n===512){this.port.postMessage(this.b.slice());this.n=0}}return true}})"],{type:'text/javascript'}));
  await ctx.audioWorklet.addModule(u);URL.revokeObjectURL(u);const s=ctx.createMediaStreamSource(stream);node=new AudioWorkletNode(ctx,'cap');node.port.onmessage=e=>{if(on)block(e.data)};s.connect(node);const z=ctx.createGain();z.gain.value=0;node.connect(z).connect(ctx.destination)}
 function shut(){if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)ctx.close().catch(()=>{});stream=ctx=node=null;drop()}
 return{load,get on(){return on},get active(){return talk||out>0},get failed(){return failed},get ready(){return ready},
  supported:!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.AudioWorkletNode&&window.Worker&&window.WebAssembly),
  async start(){if(on||starting)return starting;load();onState('open');starting=open().then(()=>{if(failed){shut();return onState('fail')}on=true;silent=peak=0;onState(ready?'listen':'load',pct)}).catch(e=>{shut();onState(e.name==='NotAllowedError'?'denied':'nomic')}).finally(()=>starting=null);return starting},
  stop(){on=false;shut();onLevel(0,false);onState('off')},
  reset:drop,flush(){if(talk&&len>.4){const a=buf;talk=false;buf=[];pre=[];loud=0;send(a,true)}},
  async devices(){try{return (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId)}catch(e){return[]}},
  current(){return stream?stream.getAudioTracks()[0].getSettings().deviceId:''},
  async use(d){device=d;if(on){on=false;shut();await this.start()}}}}
