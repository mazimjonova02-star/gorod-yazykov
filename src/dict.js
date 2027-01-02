import G from './gloss.json';
// Мой словарик: слова, на которых человек споткнулся. Возвращаются через 2, 4, 8, 16 и 32 дня, потом считаются выученными.
const KEY='gorod-dict',DAY=864e5,GAP=[2,4,8,16,32];
const SMALL=new Set("a an the i you he she it we they me him her us them my your his its our their is are am was were be been do does did have has had to of in on at and or but not no yes so this that with for from by as if i'm it's that's let's don't can will ok oh please what who how can't cannot don't didn't isn't very there then some any all one two not".split(' '));
const has=w=>Object.prototype.hasOwnProperty.call(G,w)?w:null;
export const clean=w=>w.toLowerCase().replace(/[’`]/g,"'").replace(/^[^a-z]+|[^a-z]+$/g,'');
// Начальная форма: stopped → stop, cities → city
export function base(x){const w=clean(x);if(!w)return null;if(has(w))return w;const q=w.replace(/'s$/,'');if(has(q))return q;
 for(const[s,r]of[['ies','y'],['ied','y'],['ying','ie'],['ing',''],['ing','e'],['ed',''],['ed','e'],['es',''],['s',''],['er',''],['er','e'],['est',''],['est','e'],['ly','']])if(q.endsWith(s)&&q.length-s.length>1){const b=q.slice(0,-s.length)+r;if(has(b))return b;if(!r&&/(.)\1$/.test(b)&&has(b.slice(0,-1)))return b.slice(0,-1)}return null}
export const mean=x=>{const b=base(x);return b?G[b]:''};
export const split=t=>(t.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[]);
export const worth=x=>{const b=base(x);return b&&b.length>2&&!SMALL.has(b)?b:null};
export function all(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
const put=d=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
// id = реплика, где слово встретилось. s = сколько раз подряд вспомнила, t = когда вернуть.
export function add(x,id,now=Date.now()){const b=worth(x);if(!b)return null;const d=all(),o=d[b];if(o&&o.s===0&&o.t>now)return b;d[b]={id:id||(o&&o.id)||'',s:0,t:now+GAP[0]*DAY,n:(o?o.n:0)+1};put(d);return b}
export function score(b,ok,now=Date.now()){const d=all(),o=d[b];if(!o)return;if(ok){o.s++;o.t=o.s>=GAP.length?0:now+GAP[o.s]*DAY}else{o.s=0;o.n++;o.t=now+GAP[0]*DAY}put(d)}
export function drop(b){const d=all();delete d[b];put(d)}
export const due=(now=Date.now())=>{const d=all();return Object.keys(d).filter(b=>d[b].t&&d[b].t<=now).sort((a,b)=>d[a].t-d[b].t)};
export function merge(m){const d=all();for(const b in m)if(has(b)&&(!d[b]||m[b].s>d[b].s))d[b]=m[b];put(d)}
export const when=o=>{if(!o.t)return'выучено';const n=Math.ceil((o.t-Date.now())/DAY);return n<=0?'пора вспомнить':n===1?'вернётся завтра':'вернётся через '+n+(n%10===1&&n!==11?' день':n%10>1&&n%10<5&&(n<10||n>20)?' дня':' дней')};
// Фраза для повторения: слово спрятано в той реплике, где встретилось, или в самой короткой подходящей.
export function phrase(b,L){const o=all()[b]||{},fit=l=>l&&l[2]&&!/[¡¿]/.test(l[1])&&split(l[1]).some(w=>base(w)===b)&&split(l[1]).length<15;let id=fit(L[o.id])?o.id:null;if(!id)for(const k in L)if(fit(L[k])&&split(L[k][1]).length>2&&(!id||L[k][1].length<L[id][1].length))id=k;if(!id)return{id:'',en:b,ru:G[b],g:'____',hit:b};
 const[,en,ru]=L[id];let hit='';const g=en.replace(/[A-Za-z]+(?:['’][A-Za-z]+)*/g,w=>!hit&&base(w)===b?(hit=w,'____'):w);return{id,en,ru,g,hit}}
