// Прогресс игрока. Хранится в браузере, поэтому на другом устройстве он свой.
const KEY='gorod';
export function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY));const old=JSON.parse(localStorage.getItem('gorod-1'));s=s&&s.done?s:{done:{}};if(old&&!s.done[1])s.done[1]={day:old.day}}catch(e){}return s&&s.done?s:{done:{}}}
// Место внутри уровня: если закрыть игру посередине, она продолжится с последней части.
export function setMid(m){const s=load();if(m)s.mid=m;else delete s.mid;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
export function finish(n){const s=load();if(s.mid&&s.mid.n===n)delete s.mid;const d=s.done[n]||{};s.done[n]={day:d.day||new Date().toISOString().slice(0,10),times:(d.times||0)+1};try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return s}
