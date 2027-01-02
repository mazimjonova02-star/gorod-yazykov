// «15 минут на сегодня»: старые слова, кусок уровня, минута разговора. Отмечаем, сколько дней подряд.
const KEY='gorod-day',iso=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const NAMES={words:'Старые слова',level:'Кусок истории',talk:'Минута разговора'};
export function today(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}s=s||{row:0,last:''};if(s.d!==iso())s={d:iso(),did:[],row:s.row,last:s.last};const y=new Date();y.setDate(y.getDate()-1);if(s.last&&s.last!==iso()&&s.last!==iso(y))s.row=0;return s}
const put=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return s};
export const plan=words=>words?['words','level','talk']:['level','talk'];
export const next=(s,words)=>plan(words).find(k=>!s.did.includes(k))||null;
export function did(k,words){const s=today();if(!s.did.includes(k))s.did.push(k);if(!next(s,words)&&s.last!==s.d){s.row++;s.last=s.d}return put(s)}
export const on=v=>{try{if(v===undefined)return sessionStorage.getItem(KEY)==='1';v?sessionStorage.setItem(KEY,'1'):sessionStorage.removeItem(KEY)}catch(e){}return!!v};
export const days=n=>n+(n%10===1&&n%100!==11?' день':n%10>1&&n%10<5&&(n%100<10||n%100>20)?' дня':' дней');
