// Прогресс игрока. Хранится в браузере, поэтому на другом устройстве он свой.
const KEY='gorod';
export function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY));const old=JSON.parse(localStorage.getItem('gorod-1'));s=s&&s.done?s:{done:{}};if(old&&!s.done[1])s.done[1]={day:old.day}}catch(e){}return s&&s.done?s:{done:{}}}
// Место внутри уровня: если закрыть игру посередине, она продолжится с последней части.
export function setMid(m){const s=load();if(m)s.mid=m;else delete s.mid;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
export function finish(n){const s=load();if(s.mid&&s.mid.n===n)delete s.mid;const d=s.done[n]||{};s.done[n]={day:d.day||new Date().toISOString().slice(0,10),times:(d.times||0)+1};try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return s}
// Ссылка с прогрессом: открыл на другом устройстве, и пройденное добавилось.
const pack=o=>btoa(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
export function makeLink(){const s=load(),d={};for(const n in s.done)d[n]=[s.done[n].day,s.done[n].times||1];return location.origin+location.pathname+'#save='+pack({d,m:s.mid?[s.mid.n,s.mid.k]:0})}
export function readLink(){const h=location.hash;if(!h.startsWith('#save='))return false;try{const o=JSON.parse(atob(h.slice(6).replace(/-/g,'+').replace(/_/g,'/'))),s=load();for(const n in o.d)if(+n>0&&+n<100&&!s.done[n])s.done[+n]={day:String(o.d[n][0]).slice(0,10),times:+o.d[n][1]||1};if(o.m&&!s.mid)s.mid={n:+o.m[0],k:+o.m[1],notes:[]};localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}history.replaceState(null,'',location.pathname);return true}
