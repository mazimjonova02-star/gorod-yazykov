// Озвучка ElevenLabs: node voice.mjs. Ключ берётся из файла .env, на сайт он не попадает.
import fs from 'node:fs';
const key=(fs.existsSync('.env')?fs.readFileSync('.env','utf8'):'').match(/^ELEVENLABS_API_KEY=(\S+)/m)?.[1];
if(!key){console.error('Нет ключа: вставь его в файл .env после ELEVENLABS_API_KEY=');process.exit(1)}
const H={'xi-api-key':key,'content-type':'application/json'},api='https://api.elevenlabs.io/v1/';
const r=await fetch(api+'voices',{headers:H});if(!r.ok){console.error('ElevenLabs не принял ключ:',r.status);process.exit(1)}
const vs=(await r.json()).voices.filter(v=>v.category==='premade');
const pick=(g,acc,skip=[])=>{const c=vs.filter(v=>v.labels?.gender===g&&!skip.includes(v.voice_id));return (c.find(v=>acc.test(v.labels.accent||''))||c[0]||vs[0]).voice_id};
const radio=pick('male',/british/i),farmer=pick('male',/austral/i,[radio]),hero=pick('female',/american/i),V={radio,farmer,hero,spanish:hero};
const L=JSON.parse(fs.readFileSync('src/lines.json')),mf='docs/audio/manifest.json',M=JSON.parse(fs.readFileSync(mf));
for(const[id,[who,text]]of Object.entries(L)){const f=`docs/audio/${id}.mp3`;if(M[id]&&fs.existsSync(f)&&!process.argv.includes('--all'))continue;
  const q=await fetch(api+'text-to-speech/'+V[who]+'?output_format=mp3_44100_64',{method:'POST',headers:H,body:JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:.4,similarity_boost:.8,style:.35,speed:.75}})});
  if(!q.ok){console.error(id,q.status,(await q.text()).slice(0,200));process.exitCode=1;break}
  fs.writeFileSync(f,Buffer.from(await q.arrayBuffer()));M[id]=Date.now();fs.writeFileSync(mf,JSON.stringify(M));console.log('готово:',id)}
