import F from './freq.txt';
import {base,mean} from './dict.js';
// Разбор речи и письма. Сначала свои правила (типичные ошибки русскоязычных), потом бесплатная модель прямо в браузере.
const RANK=new Map(F.split(' ').map((w,i)=>[w,i]));
const words=t=>t.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[];
// [что ищем, на что меняем, почему]
const N='(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|\\d+)';
const RULES=[
 [/\b(I|you|we|they)( am|'m| are|'re) agree\b/gi,'$1 agree','agree уже глагол, am и are перед ним не нужны'],
 [/\b(he|she|it)( is|'s) agree\b/gi,'$1 agrees','agree уже глагол, is перед ним не нужен'],
 [/\b(I|you|we|they) very (like|love|want|enjoy|hate) (.+?)(?=$|[.,!?;]| because| but| and| when| so )/gi,'$1 $2 $3 very much','very much ставят в конец: I like it very much'],
 [/\b(he|she) very (likes|loves|wants|enjoys|hates) (.+?)(?=$|[.,!?;]| because| but| and| when| so )/gi,'$1 $2 $3 very much','very much ставят в конец: she likes it very much'],
 [new RegExp('\\b(I|you|we|they|he|she) (?:have|has) ((?:'+N+'[ -]?)+) years?( old)?\\b','gi'),(m,a,b)=>a+' '+(/^i$/i.test(a)?'am':/^(he|she)$/i.test(a)?'is':'are')+' '+b.trim()+' years old','возраст говорят с be: I am 20 years old'],
 [/\b(depend|depends|depended) (from|of)\b/gi,'$1 on','depend всегда с on: it depends on…'],
 [/\b(am|is|are|'m|'s|'re) not agree\b/gi,(m,a)=>(/is|'s/i.test(a)?'does':'do')+' not agree','agree уже глагол, отрицание строим с do not'],
 [/\bmany (informations?|advices?|homeworks?|knowledges?|money|moneys)\b/gi,(m,a)=>'a lot of '+a.replace(/s$/i,''),'это слово не считают поштучно, поэтому a lot of'],
 [/\bmore (better|worse|bigger|smaller|easier|cheaper|faster|older|younger|stronger|happier|harder|cleaner|safer)\b/gi,'$1','-er уже значит «более», more лишнее'],
 [/\b(want|wants|wanted) that (I|you|he|she|we|they) (?:will )?([a-z]+)/gi,(m,a,b,c)=>a+' '+{i:'me',you:'you',he:'him',she:'her',we:'us',they:'them'}[b.toLowerCase()]+' to '+c,'want + кого + to: I want you to help'],
 [/\b(am|is|are|'m|'s|'re) (living|working|studying|learning|waiting|playing|teaching) ([^.,!?]*?)(since|for) (?=\w+ (?:years?|months?|weeks?|days?|hours?)|\d{4}|last|childhood|[A-Z])/g,(m,a,b,c,d)=>({am:'have',is:'has',are:'have',"'m":"'ve","'s":"'s","'re":"'ve"}[a])+' been '+b+' '+c+d+' ','началось раньше и длится до сих пор: have been + -ing'],
 [/\b(say|said|says) (me|him|her|us|them)\b/gi,(m,a,b)=>({say:'tell',said:'told',says:'tells'})[a.toLowerCase()]+' '+b,'сказать кому-то = tell: she told me'],
 [/\b(informations|advices|furnitures|homeworks|knowledges|researches|equipments|luggages|moneys)\b/gi,m=>m.slice(0,-1),'это слово не бывает во множественном числе'],
 [/\bpeople (is|was|has|goes|likes|wants|thinks|needs|does)\b/gi,(m,a)=>'people '+{is:'are',was:'were',has:'have',goes:'go',likes:'like',wants:'want',thinks:'think',needs:'need',does:'do'}[a.toLowerCase()],'people это «они»: people are, people like'],
 [/\bhow (do you|does it|is it|is this) call(ed)?\b/gi,(m,a)=>/do you/i.test(m)?'what do you call':'what '+(/this/i.test(m)?'is this':'is it')+' called','«как называется» = What is it called?'],
 [/\b(speak|speaks|spoke|play|plays|played|sing|sings|cook|cooks|cooked|dance|dances|swim|swims|know|knows|sleep|slept|work|works|understand) ((?:[a-z]+ ){0,2}?)(very |so |really |pretty )?good\b(?! [a-z]+)/gi,(m,a,b,c)=>a+' '+(b||'')+(c||'')+'well','как делаешь? well, а не good: she speaks well'],
 [/\bdiscuss about\b/gi,'discuss','после discuss нет about'],
 [/\bmarried with\b/gi,'married to','married всегда с to'],
 [/\b(listen|listens|listened|listening) (music|songs?|the radio|podcasts?|him|her|me|you|them)\b/gi,'$1 to $2','listen всегда с to: listen to music'],
 [/\bin (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?\b/g,m=>m.replace('in','on'),'с днями недели ставят on'],
 [/\bto the home\b|\bto home\b/gi,'home','go home без to'],
 [/\b(can|could|must|should|will|would|may|might) to ([a-z]+)\b/gi,'$1 $2','после can, must, should нет to'],
 [/\b(didn't|did not|don't|doesn't|did) (went|saw|was|had|got|made|came|took|said|bought|knew|thought|ate|found|gave|told|left)\b/gi,(m,a,b)=>a+' '+{went:'go',saw:'see',was:'be',had:'have',got:'get',made:'make',came:'come',took:'take',said:'say',bought:'buy',knew:'know',thought:'think',ate:'eat',found:'find',gave:'give',told:'tell',left:'leave'}[b.toLowerCase()],'после did и don\'t глагол в начальной форме'],
 [/\b(feel|feels|felt) myself\b/gi,'$1','feel без myself: I feel good'],
 [/\bon (the )?(picture|photo)\b/gi,'in the $2','«на картинке» = in the picture'],
 [/\b(a|an) ([a-z]+ )?(people|children|men|women)\b/gi,'$2$3','a ставят только перед одним'],
 [/\bon english\b/gi,'in English','«на английском» = in English']];
export function rules(text){let t=text;const notes=[];for(const[re,to,why]of RULES)t=t.replace(re,(...a)=>{const m=a[0],s=typeof to==='function'?to(...a):to.replace(/\$(\d)/g,(x,n)=>a[+n]||'');const r=s.replace(/ +/g,' ');if(r.toLowerCase()!==m.toLowerCase())notes.push({from:m.trim(),to:r.trim(),why});return r});return{text:t,notes}}
// Сравнение по словам: что именно поменялось.
const eq=(a,b)=>a.toLowerCase().replace(/’/g,"'")===b.toLowerCase().replace(/’/g,"'");
function diff(a,b){const A=words(a),B=words(b),m=A.length,n=B.length,d=[...Array(m+1)].map(()=>new Int16Array(n+1));for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)d[i][j]=eq(A[i],B[j])?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
 const out=[];let i=0,j=0,c=null;const push=()=>{if(c){out.push(c);c=null}};while(i<m||j<n){if(i<m&&j<n&&eq(A[i],B[j])){push();i++;j++}else{c=c||{a:[],b:[],prev:A[i-1]||'',next:A[i+1]||'',bi:j};if(j>=n||i<m&&d[i+1][j]>=d[i][j+1])c.a.push(A[i++]);else c.b.push(B[j++]);c.next=A[i]||''}}push();return{out,A,B,same:d[0][0]}}
const ART=/^(a|an|the)$/i,BE=/^(am|is|are|was|were|be|been|'m|'s|'re)$/i,PREP=/^(in|on|at|to|for|from|of|with|by|about|into|during|since)$/i,MOD=/^(do|does|did|don't|doesn't|didn't|have|has|had|will|would)$/i,PRON=/^(it|this|that|i|he|she|they|we|you)$/i,PAST=/(ed|went|was|were|had|did|got|made|came|took|said|bought|knew|thought|ate|found|gave|told|left|saw|met|felt|read|wrote|began|became|spent|won|lost|slept|ran|drove|flew|taught|brought|built|paid|sold|sent|kept|heard|stood|understood)$/i;
function why({a,b,next,prev}){const x=a.join(' '),y=b.join(' ');
 if(!a.length&&b.length===1){if(ART.test(y))return y.toLowerCase()==='the'?'нужен the: речь о конкретном':'нужен артикль '+y.toLowerCase()+': один предмет из многих';if(BE.test(y))return'в английском нельзя без глагола be: '+y;if(y.toLowerCase()==='to')return'не хватает to';if(PREP.test(y))return'не хватает предлога '+y;if(PRON.test(y))return'не хватает '+y+': в предложении должно быть подлежащее';if(MOD.test(y))return'вопрос, отрицание или время строят с '+y}
 if(a.length===1&&!b.length){if(ART.test(x))return'артикль здесь не нужен';if(PREP.test(x))return'предлог '+x+' здесь лишний';return'слово '+x+' лишнее'}
 if(a.length===1&&b.length===1){const p=x.toLowerCase(),q=y.toLowerCase();if(ART.test(p)&&ART.test(q))return q==='an'?'перед гласным звуком an':'другой артикль: '+q;if(PREP.test(p)&&PREP.test(q))return'другой предлог: '+q;if(BE.test(p)&&BE.test(q))return PAST.test(q)&&!PAST.test(p)?'это прошлое: '+q:'форма be меняется: '+(prev?prev+' ':'')+y;
  const l=(s)=>base(s)||s;if(/^(which|that)$/.test(p)&&q==='who')return'о людях говорят who';if(/ed$/.test(p)&&PAST.test(q)&&!/ed$/.test(q))return'неправильный глагол, прошлое у него особое: '+q;if(q===p+'s'||q===p+'es'||q===p.replace(/y$/,'ies'))return/^(he|she|it|always|never|often|usually|also|really|who)$/i.test(prev)||/(s|es)$/.test(q)&&/^(who|that|which|everyone|everybody)$/i.test(prev)?'он, она, оно: к глаголу добавляем -s':'здесь нужна форма с -s: много предметов или глагол для he, she, it';if(p===q+'s'||p===q+'es'||p===q.replace(/y$/,'ies'))return'здесь -s не нужна';if(/ing$/.test(q)&&!/ing$/.test(p))return'здесь нужна форма на -ing';if(PAST.test(q)&&!PAST.test(p))return'это уже было, нужно прошлое время: '+q;if(l(p)===l(q))return'другая форма слова: '+q;return'лучше другое слово или написание: '+q}
 if(/^to /i.test(y)&&!/^to/i.test(x))return'здесь нужно to + глагол';if(/(have|has) been/i.test(y))return'длится до сих пор: have been';if(PAST.test(y.split(' ').pop())&&!PAST.test(x))return'это уже было, нужно прошлое время';return'так говорят естественнее'}
// Режем на предложения. Пауза в речи ещё не точка: «I went to the. Shop» склеиваем.
export function sentences(parts,spoken){let t=Array.isArray(parts)?parts:[parts];if(spoken){const o=[];for(const s of t.map(s=>s.trim()).filter(Boolean)){const p=o[o.length-1],last=p&&(words(p).pop()||'').toLowerCase();if(p&&(/^(the|a|an|to|of|and|but|or|my|your|our|their|in|on|at|for|with|because|so|is|are|was|were|am|very|i|we|they|he|she|if|when|that|which)$/.test(last)||words(p).length<2||/[,]$|\.\.\.$|…$/.test(p)))o[o.length-1]=p.replace(/[.,!?…\s]+$/,'')+' '+(/^(I|I'm|I've)\b/.test(s)?s:s[0].toLowerCase()+s.slice(1));else o.push(s)}t=o}
 const out=[];for(const s of t)for(const q of s.match(/[^.!?\n]+[.!?]*/g)||[]){const z=q.trim();if(!words(z).length)continue;const w=words(z);if(w.length>45){const c=z.split(/,\s+(?=and|but|so|because|which)/);out.push(...c)}else out.push(z)}return out}
const tidy=(s,spoken)=>spoken?s.replace(/\b(um+|uh+|erm*|hmm+|mm+|ah)\b[,.]?\s*/gi,'').replace(/\b(\w+)( \1\b)+/gi,'$1').trim():s;
// Модель проверки грамматики
let w=null,state='',cb=new Map(),nid=0,wait=[],prog=null;
export const fixer={get state(){return state},progress(f){prog=f},
 load(){if(w||state==='fail')return;state='load';try{w=new Worker('fix.js?v=1'+(window.__fixLocal?'&local':''))}catch(e){state='fail';return}w.onerror=()=>done('fail');w.onmessage=e=>{const m=e.data;if(m.k==='load'){if(prog)prog(m.v)}else if(m.k==='ready')done('ready');else if(m.k==='fail'){console.warn('fix',m.v);done('fail')}else{const f=cb.get(m.id);cb.delete(m.id);if(f)f(m.t)}};
  const done=s=>{state=s;wait.splice(0).forEach(f=>f());if(s==='fail'){for(const f of cb.values())f(null);cb.clear()}}},
 ready(){this.load();return state==='load'?new Promise(r=>wait.push(r)):Promise.resolve()},
 fix(t){return state!=='ready'?Promise.resolve(null):new Promise(r=>{cb.set(++nid,r);w.postMessage({id:nid,text:t})})}};
// Разбор одного предложения
export async function one(src,spoken){const s=tidy(src,spoken);if(words(s).length<2)return{src:s,out:s,notes:[]};const r=rules(s);let out=r.text;const m=await fixer.fix(out.replace(/\s+/g,' ').replace(/([^.!?])$/,'$1.'));
 if(m){const d=diff(out,m),n=Math.max(d.A.length,d.B.length);if(n-d.same<=Math.max(2,n*.45)){for(const c of d.out){const ctx=(c.a.length?'':c.prev?c.prev+' ':'')+(c.a.join(' ')||'…')+(c.a.length?'':c.next?' '+c.next:'');const to=(c.a.length?'':c.prev?c.prev+' ':'')+c.b.join(' ')+(c.a.length&&c.b.length?'':c.next?' '+c.next:'');const from=c.a.length&&!c.b.length?c.a.join(' ')+(c.next?' '+c.next:''):ctx.replace('… ','').replace('…','');const F=to.trim()?from:(c.prev+' '+from).trim(),Z=to.trim()||c.prev;if(F.toLowerCase()!==Z.toLowerCase())r.notes.push({from:F,to:Z,why:why(c)})}out=m}}
 return{src:s,out,notes:r.notes}}
export async function review(parts,spoken,on){const S=sentences(parts,spoken),o=[];for(let i=0;i<S.length;i++){if(on)on(i,S.length);o.push(await one(S[i],spoken))}return o}
// Числа для ориентира IELTS
const LINK=['because','although','though','however','while','whereas','so that','as a result','for example','for instance','such as','first of all','firstly','secondly','finally','in addition','moreover','furthermore','on the other hand','on the one hand','therefore','in conclusion','to sum up','in my opinion','i believe','i think','unless','even if','even though','despite','which','who','if','when','since','also','overall','instead','after','before','until'];
const STRONG=new Set(['although','however','whereas','so that','as a result','for instance','in addition','moreover','furthermore','on the other hand','therefore','in conclusion','to sum up','unless','even if','even though','despite','which','while','overall','instead']);
export function facts(text,rev){const W=words(text).map(x=>x.toLowerCase()),n=W.length,low=' '+W.join(' ')+' ',uniq=new Set(W.map(x=>base(x)||x));const rare=[...uniq].filter(x=>{const r=RANK.get(x);return x.length>3&&(r===undefined||r>1000)}),link=LINK.filter(l=>low.includes(' '+l+' ')),errs=rev.reduce((s,r)=>s+r.notes.length,0),clean=rev.filter(r=>!r.notes.length).length;return{n,uniq:uniq.size,ttr:n?uniq.size/Math.sqrt(2*n):0,rare,link,strong:link.filter(l=>STRONG.has(l)),errs,per:n?errs/n*100:0,clean,sent:rev.length,avg:rev.length?n/rev.length:0}}
const pick=(v,t)=>{let b=t[0][1];for(const[x,y]of t)if(v>=x)b=y;return b},half=x=>Math.round(x*2)/2;
const acc=f=>f.per<=1?7.5:f.per<=2.5?7:f.per<=4.5?6.5:f.per<=7?6:f.per<=10?5.5:f.per<=14?5:f.per<=20?4.5:4;
// Это грубая линейка по счётным признакам, не оценка экзаменатора. Выше 7,5 она не различает.
export function speakBand(f,sec,said=f.n){const wpm=said/Math.max(20,sec)*60;const flu=Math.min(pick(wpm,[[0,3.5],[25,4],[45,4.5],[60,5],[75,5.5],[90,6],[110,6.5],[130,7]]),pick(sec,[[0,4],[40,5],[70,6],[95,7.5]])),lex=(pick(f.ttr,[[0,4],[3,4.5],[3.8,5],[4.5,5.5],[5.2,6],[5.9,6.5],[6.6,7]])+pick(f.rare.length/f.n*100,[[0,4.5],[3,5],[6,5.5],[9,6],[12,6.5],[16,7]]))/2,gr=(acc(f)+pick(f.strong.length+f.link.length*.5,[[0,4],[2,5],[3.5,5.5],[5,6],[7,6.5],[9,7]]))/2;const cap=f.n<40?4:f.n<80?5:f.n<130?6:7.5;const b=Math.min(cap,half((flu+lex+gr)/3));return{b,wpm:Math.round(wpm),parts:[['Беглость',half(flu)],['Слова',half(lex)],['Грамматика',half(gr)]]}}
export function essayBand(f,paras,rel){const len=pick(f.n,[[0,3],[100,4],[150,4.5],[200,5],[230,5.5],[250,7.5]]),coh=Math.min((pick(paras,[[1,4.5],[2,5],[3,5.5],[4,6.5],[5,7]])+pick(f.strong.length,[[0,4.5],[1,5],[2,5.5],[3,6],[4,6.5],[6,7]]))/2,len+1),task=Math.min(len,rel<.2?4.5:rel<.4?6:7),lex=(pick(f.ttr,[[0,4],[4,4.5],[5,5],[5.8,5.5],[6.5,6],[7.2,6.5],[8,7]])+pick(f.rare.length/Math.max(1,f.n)*100,[[0,4.5],[5,5],[9,5.5],[13,6],[17,6.5],[22,7]]))/2,gr=(acc(f)+pick(f.avg,[[0,4.5],[9,5.5],[12,6],[14,6.5],[16,7],[30,6]]))/2;return{b:half((coh+task+lex+gr)/4),parts:[['Ответ на задание',half(task)],['Логика и связки',half(coh)],['Слова',half(lex)],['Грамматика',half(gr)]]}}
export const range=b=>b<=4?'до 4,5':String(b-.5).replace('.',',')+'–'+String(Math.min(7.5,b+.5)).replace('.',',');
export const about=(prompt,text)=>{const k=[...new Set(words(prompt).map(x=>base(x)||x.toLowerCase()).filter(x=>x.length>4))],h=new Set(words(text).map(x=>base(x)||x.toLowerCase()));return k.length?k.filter(x=>h.has(x)).length/k.length:1};
export const count=t=>words(t).length;
export {mean};
