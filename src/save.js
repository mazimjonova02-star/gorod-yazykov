// Прогресс игрока. Хранится в браузере, поэтому на другом устройстве он свой.
const KEY='gorod';
export function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY));const old=JSON.parse(localStorage.getItem('gorod-1'));s=s&&s.done?s:{done:{}};if(old&&!s.done[1])s.done[1]={day:old.day}}catch(e){}return s&&s.done?s:{done:{}}}
// Место внутри уровня: если закрыть игру посередине, она продолжится с последней части.
export function setMid(m){const s=load();if(m)s.mid=m;else delete s.mid;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
export function finish(n){const s=load();if(s.mid&&s.mid.n===n)delete s.mid;const d=s.done[n]||{};s.done[n]={day:d.day||new Date().toISOString().slice(0,10),times:(d.times||0)+1};try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return s}
import * as Dict from './dict.js';
// Ссылка с прогрессом: открыл на другом устройстве, и пройденное добавилось.
const pack=o=>btoa(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
// Кириллицы внутри нет, поэтому btoa хватает. small = короткая версия для QR-кода.
export function makeLink(small){const s=load(),d={},w={},D=Dict.all(),K=Object.keys(D).sort((a,b)=>(D[b].t||0)-(D[a].t||0));for(const n in s.done)d[n]=[s.done[n].day,s.done[n].times||1];for(const k of small?K.slice(0,40):K)w[k]=small?[D[k].s,Math.round(D[k].t/864e5)]:[D[k].s,Math.round(D[k].t/864e5),D[k].n,D[k].id];let r=0;try{const q=JSON.parse(localStorage.getItem('gorod-day'));if(q&&q.last)r=[q.row,q.last]}catch(e){}return location.origin+location.pathname+'#save='+pack({d:small?Object.keys(d).map(Number):d,m:s.mid?[s.mid.n,s.mid.k]:0,w,r})}
// Объединяем, а не заменяем: что пройдено хоть на одном устройстве, остаётся пройденным.
export function readLink(){const h=location.hash;if(!h.startsWith('#save='))return false;try{const o=JSON.parse(atob(h.slice(6).replace(/-/g,'+').replace(/_/g,'/'))),s=load(),day=new Date().toISOString().slice(0,10),d=Array.isArray(o.d)?Object.fromEntries(o.d.map(n=>[n,[day,1]])):o.d;for(const n in d)if(+n>0&&+n<=24&&!s.done[n])s.done[+n]={day:String(d[n][0]).slice(0,10),times:+d[n][1]||1};
 if(o.m&&!s.done[o.m[0]]&&(!s.mid||s.mid.n<o.m[0]||s.mid.n===o.m[0]&&s.mid.k<o.m[1]))s.mid={n:+o.m[0],k:+o.m[1],notes:[]};if(s.mid&&s.done[s.mid.n]&&!(load().mid))delete s.mid;localStorage.setItem(KEY,JSON.stringify(s));
 if(o.w){const m={};for(const k in o.w){const a=o.w[k];if(/^[a-z'-]{2,20}$/.test(k))m[k]={s:+a[0]||0,t:(+a[1]||0)*864e5,n:+a[2]||1,id:String(a[3]||'').slice(0,20)}}Dict.merge(m)}
 if(Array.isArray(o.r)){const q=JSON.parse(localStorage.getItem('gorod-day')||'{"did":[],"row":0,"last":""}');if(/^\d{4}-\d\d-\d\d$/.test(o.r[1])&&o.r[1]>=(q.last||''))Object.assign(q,{row:+o.r[0]||0,last:o.r[1]});localStorage.setItem('gorod-day',JSON.stringify(q))}}catch(e){console.warn('save',e)}history.replaceState(null,'',location.pathname);return true}
