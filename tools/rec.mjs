import {open} from './lib.mjs';import fs from 'fs';import http from 'http';const {like}=await import('/home/user/gorod-yazykov/src/match.js');
http.createServer((q,s)=>{s.setHeader('access-control-allow-origin','*');s.end(fs.readFileSync('/tmp/w16/'+q.url.slice(1)))}).listen((8309+(+process.argv[2])));
const L=JSON.parse(fs.readFileSync('/tmp/w16/list.json')),part=0,N=1;const{b,p}=await open({width:300,height:200});await p.goto('http://localhost:8124/ears/vocab.json');
await p.evaluate(()=>{window.w=new Worker('/ears.js?v=6');window.q={};w.onmessage=e=>{const d=e.data;if(d.k==='text')q[d.id](d.t)}});let bad=0;
for(let i=part;i<L.length;i+=N){const[t,k,v,f]=L[i];const h=await p.evaluate(async([f,i,U9,MODE])=>{const a=new Float32Array(await(await fetch(U9+f)).arrayBuffer());return new Promise(r=>{q[i]=r;w.postMessage({id:i,pcm:a,mode:MODE},[a.buffer])})},[f,i,"http://localhost:"+(8309+(+process.argv[2]))+"/",+process.argv[3]]);const re=new RegExp(k.slice(1,-1)),ok=re.test(h.toLowerCase())||like(h.toLowerCase(),t);if(!ok)bad++;console.log(ok?'ok ':'BAD',t,'|',v,'|',h)}
await b.close();process.exit()
