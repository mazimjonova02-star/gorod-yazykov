// Проверка грамматики прямо в браузере. Модель: vennify/t5-base-grammar-correction (в формате Xenova), лицензия CC BY-NC-SA 4.0, только некоммерческое использование.
// С Hugging Face скачивается только сама модель, один раз. Текст человека никуда не уходит.
import * as ort from 'onnxruntime-web/wasm';
import {Tokenizer} from '@huggingface/tokenizers';
const LOCAL=self.location.search.includes('local'),HF=LOCAL?new URL('./fix/',self.location.href).href:'https://huggingface.co/Xenova/t5-base-grammar-correction/resolve/c439d702d7b7b178b96b64d4dc4537308963c271/';
const at=p=>new URL(p,self.location.href).href,SIZE=251e6,LAYERS=12,HEADS=12,DIM=64,EOS=1;
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={mjs:at('./ort/ort-wasm-simd-threaded.mjs'),wasm:at('./ort/ort-wasm-simd-threaded.wasm')};
const got={};
async function file(name){let c=null;try{c=await caches.open('gorod-fix-1')}catch(e){}const u=HF+name,r0=c&&await c.match(u);if(r0)return new Uint8Array(await r0.arrayBuffer());
 const r=await fetch(u);if(!r.ok)throw Error(name+' '+r.status);const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got[name]=n;postMessage({k:'load',v:Math.min(.99,Object.values(got).reduce((a,b)=>a+b,0)/SIZE)})}
 const a=new Uint8Array(n);let o=0;for(const p of parts){a.set(p,o);o+=p.length}if(c)await c.put(u,new Response(a)).catch(()=>{});return a}
const json=async n=>JSON.parse(new TextDecoder().decode(await file(n))),opt={executionProviders:['wasm'],graphOptimizationLevel:'all'};
const ready=(async()=>{const tok=new Tokenizer(await json('tokenizer.json'),await json('tokenizer_config.json'));let b=await file('onnx/encoder_model_quantized.onnx');const enc=await ort.InferenceSession.create(b,opt);b=null;b=await file('onnx/decoder_model_merged_quantized.onnx');const dec=await ort.InferenceSession.create(b,opt);return{tok,enc,dec}})();
async function fix(text){const{tok,enc,dec}=await ready,ids=tok.encode('grammar: '+text).ids,N=ids.length,big=a=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),[1,a.length]),mask=big(ids.map(()=>1));
 const h=(await enc.run({input_ids:big(ids),attention_mask:mask})).last_hidden_state;let past={},t=0,first=true;const out=[];
 for(let i=0;i<LAYERS;i++)for(const s of['decoder','encoder'])for(const k of['key','value'])past[`past_key_values.${i}.${s}.${k}`]=new ort.Tensor('float32',new Float32Array(0),[1,HEADS,0,DIM]);
 for(let n=0;n<N+24;n++){const r=await dec.run({input_ids:big([t]),encoder_attention_mask:mask,encoder_hidden_states:h,use_cache_branch:new ort.Tensor('bool',[!first],[1]),...past}),l=r.logits.data;let b=0;for(let i=1;i<l.length;i++)if(l[i]>l[b])b=i;if(b===EOS)break;out.push(t=b);
  const next={};for(const k in past){const p=r[k.replace('past_key_values','present')];next[k]=!first&&k.includes('.encoder.')?past[k]:p}past=next;first=false}
 return tok.decode(out,{skip_special_tokens:true}).trim()}
ready.then(()=>postMessage({k:'ready'})).catch(e=>postMessage({k:'fail',v:String(e&&e.stack||e)}));
let chain=Promise.resolve();onmessage=e=>{const{id,text}=e.data;chain=chain.then(async()=>{let t=null;try{t=await fix(text)}catch(x){console.warn('fix',String(x))}postMessage({k:'text',id,t})})};
