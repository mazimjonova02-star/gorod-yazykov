// Распознавание речи прямо в браузере: модель Moonshine base (Useful Sensors, лицензия MIT). Голос никуда не отправляется.
import * as ort from 'onnxruntime-web/wasm';
const at=p=>new URL(p,self.location.href).href,EOS=2,LAYERS=8,HEADS=8,DIM=52,SIZE=63e6;
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={mjs:at('./ort/ort-wasm-simd-threaded.mjs'),wasm:at('./ort/ort-wasm-simd-threaded.wasm')};
const got={};
// Файлы модели скачиваются один раз и остаются в кэше браузера.
async function file(name){let c=null;try{c=await caches.open('gorod-ears-1')}catch(e){}const u=at('./ears/'+name);let r=c&&await c.match(u);if(r)return new Uint8Array(await r.arrayBuffer());
 r=await fetch(u);if(!r.ok)throw Error(name+' '+r.status);const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got[name]=n;postMessage({k:'load',v:Math.min(.99,Object.values(got).reduce((a,b)=>a+b,0)/SIZE)})}
 const a=new Uint8Array(n);let o=0;for(const p of parts){a.set(p,o);o+=p.length}if(c)c.put(u,new Response(a)).catch(()=>{});return a}
const opt={executionProviders:['wasm'],graphOptimizationLevel:'all'};
const ready=(async()=>{const[e,d,v]=await Promise.all([file('encoder.onnx'),file('decoder.onnx'),file('vocab.json')]);const enc=await ort.InferenceSession.create(e,opt),dec=await ort.InferenceSession.create(d,opt);return{enc,dec,vocab:JSON.parse(new TextDecoder().decode(v))}})();
async function hear(pcm,max,force){const{enc,dec,vocab}=await ready;const h=(await enc.run({input_values:new ort.Tensor('float32',pcm,[1,pcm.length])})).last_hidden_state;
 let past={},tok=1,first=true;for(let i=0;i<LAYERS;i++)for(const s of['decoder','encoder'])for(const k of['key','value'])past[`past_key_values.${i}.${s}.${k}`]=new ort.Tensor('float32',new Float32Array(0),[0,HEADS,1,DIM]);
 const out=[];for(let n=0;n<max;n++){const r=await dec.run({input_ids:new ort.Tensor('int64',BigInt64Array.of(BigInt(tok)),[1,1]),encoder_hidden_states:h,use_cache_branch:new ort.Tensor('bool',[!first],[1]),...past});
  const l=r.logits.data;if(force&&!n)l[EOS]=-1e9;let b=0;for(let i=1;i<l.length;i++)if(l[i]>l[b])b=i;if(b===EOS)break;out.push(tok=b);
  const next={};for(const k in past){const p=r[k.replace('past_key_values','present')];next[k]=!first&&k.includes('.encoder.')?past[k]:p}past=next;first=false}
 return out.map(i=>vocab[i]||'').join('').replace(/\u2581/g,' ').replace(/<[^>]*>/g,'').trim()}
ready.then(()=>hear(new Float32Array(8000),2)).then(()=>postMessage({k:'ready'})).catch(e=>postMessage({k:'fail',v:String(e&&e.stack||e)}));
onmessage=async e=>{const{id,pcm}=e.data;let t='';const max=Math.ceil(pcm.length/16000*6.5)+4;
 // На очень коротких словах модель иногда молчит. Тогда просим её всё-таки назвать лучшую догадку.
 try{t=await hear(pcm,max)||await hear(pcm,max,true)}catch(x){}t=t.replace(/\b([\w']+)(?:[ ,.!]+\1\b)+/gi,'$1');postMessage({k:'text',id,t})};
