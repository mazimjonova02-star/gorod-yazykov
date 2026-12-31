import * as T from 'three';
import {feature} from 'topojson-client';
import world from 'world-atlas/land-110m.json';
import {LEVELS} from './levels.js';
import {roadReady} from './road.js';
import {makeLink} from './save.js';
import {PARTS,CAN,TOTAL,ROAD,stats} from './course.js';
// Карта мира: глобус тёмный, пройденные места на нём раскрашиваются.
const $=i=>document.getElementById(i),rad=Math.PI/180;
export const at=(lat,lon,r=1)=>new T.Vector3(r*Math.cos(lat*rad)*Math.cos(lon*rad),r*Math.sin(lat*rad),-r*Math.cos(lat*rad)*Math.sin(lon*rad));
export function landPath(X,Y){const land=new Path2D();for(const f of feature(world,world.objects.land).features)for(const poly of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)for(const ring of poly){let sh=0,pr=null;const u=ring.map(([a,b])=>{if(pr!==null&&b>-89&&Math.abs(a-pr)>180)sh+=a>pr?-360:360;pr=a;return[a+sh,b]});for(const o of u.some(q=>Math.abs(q[0])>180)?[-360,0,360]:[0]){u.forEach(([a,b],i)=>i?land.lineTo(X(a+o),Y(b)):land.moveTo(X(a+o),Y(b)));land.closePath()}}return land}
export function createMap({audio,lines,play}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,50),globe=new T.Group();scene.background=new T.Color(0x07101c);scene.add(globe);
 const W=2048,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),X=l=>(l+180)/360*W,Y=l=>(90-l)/180*H;
 const land=landPath(X,Y);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 globe.add(new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshStandardMaterial({map:tex,roughness:.75})));
 const rim=new T.Mesh(new T.SphereGeometry(1.045,64,40),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float k=pow(clamp(-dot(n,v)*3.2,0.,1.),1.6);gl_FragColor=vec4(.35,.62,.85,k*.5);}'}));scene.add(rim);
 {const a=[];for(let i=0;i<700;i++){const v=new T.Vector3().randomDirection().multiplyScalar(30);a.push(v.x,v.y,v.z)}const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(a,3));scene.add(new T.Points(s,new T.PointsMaterial({color:0xfff2d8,size:1.5,sizeAttenuation:false})))}
 const sun=new T.DirectionalLight(0xffe6c4,3);sun.position.set(-2,2.2,3);scene.add(sun,new T.HemisphereLight(0x9fc4ea,0x24304a,1.5));
 const pins=[];let cur=null,save={done:{}},yaw=0,pitch=0,ty=0,tp=0,t=0,drag=null,on=false;
 function paint(){g.fillStyle='#0f2c47';g.fillRect(0,0,W,H);g.strokeStyle='#ffffff0f';g.lineWidth=1.5;for(let l=-150;l<=180;l+=30){g.beginPath();g.moveTo(X(l),0);g.lineTo(X(l),H);g.stroke()}for(let l=-60;l<=60;l+=30){g.beginPath();g.moveTo(0,Y(l));g.lineTo(W,Y(l));g.stroke()}
  g.fillStyle='#31475a';g.fill(land,'evenodd');g.strokeStyle='#55708a';g.lineWidth=1.5;g.stroke(land);
  for(const L of LEVELS){if(!save.done[L.n])continue;g.save();g.beginPath();g.ellipse(X(L.c[0]),Y(L.c[1]),L.r/360*W/Math.cos(L.lat*rad),L.r/180*H,0,0,7);g.clip();g.fillStyle='#1c5a78';g.globalAlpha=.55;g.fillRect(0,0,W,H);g.globalAlpha=1;g.fillStyle='#d98b45';g.fill(land,'evenodd');g.strokeStyle='#ffdca3';g.lineWidth=3;g.stroke(land);g.restore()}tex.needsUpdate=true}
 for(const L of LEVELS){const p=new T.Group(),m=new T.MeshStandardMaterial({color:0xffc05c,emissive:0xff9a30,emissiveIntensity:.7,roughness:.4}),c=new T.Mesh(new T.ConeGeometry(.026,.11,20),m),b=new T.Mesh(new T.SphereGeometry(.036,24,16),m);c.rotation.x=Math.PI;c.position.y=.055;b.position.y=.125;p.add(c,b);p.position.copy(at(L.lat,L.lon));p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p.position.clone().normalize());p.userData=L;globe.add(p);pins.push(p)}
 const seen=L=>!!save.done[L.n]||L.n===1;
 function look(L){ty=-(L.lon+90)*rad;tp=L.lat*rad*.75;const d=ty-yaw;ty=yaw+Math.atan2(Math.sin(d),Math.cos(d))}
 function show(L){cur=L;const d=save.done[L.n];if(seen(L))look(L);$('mName').textContent=d||L.n===1?L.name:'Новая история';$('mPlace').textContent=d?L.place:'Место узнаешь в игре';$('mFact').textContent=d?L.fact:'Научишься: '+CAN[L.n-1][0].toLowerCase()+CAN[L.n-1].slice(1)+'. Пройди уровень, и место на карте загорится.';$('mWords').innerHTML='';$('mHear').hidden=!d;
  if(d)for(const[w,r,id]of L.words){const b=document.createElement('button'),i=document.createElement('span');b.textContent=w;i.textContent=r;b.append(i);b.onclick=()=>audio.say(id,lines[id],null,true);$('mWords').append(b)}
  const m=save.mid&&save.mid.n===L.n;$('mFresh').hidden=!m;$('mPlay').hidden=false;$('mPlay').textContent=m?'Продолжить':d?'Сыграть ещё раз':'Играть';list()}
 // путь до финиша: три части по пять историй
 function list(){const q=stats(LEVELS,save.done),box=$('mList');box.innerHTML='';const el=(t,c,x)=>{const e=document.createElement(t);e.className=c;if(x!=null)e.textContent=x;return e};
  const bar=el('div','bar'),f=el('i','');f.style.width=q.pct+'%';bar.append(f);const rd=el('div','road');ROAD.forEach(([a,b,c],i)=>{const x=el('div',i===q.stage?'now':i<q.stage?'past':'');x.append(el('b','',a),el('span','',b),el('i','',c));rd.append(x)});box.append(rd,el('p','sum',q.end?'Весь путь пройден! '+q.words+' в копилке.':'Пройдено '+q.n+' из '+TOTAL+', в копилке '+q.words),bar);
  PARTS.forEach((P,k)=>{const d=el('div','part'+(k===q.part?' now':'')),r=el('div','dots');d.append(el('b','',P.n?P.name:'Этап 1, часть '+(k+1)+': '+P.name.toLowerCase()),el('span','',P.can));for(let n=q.starts[k];n<q.starts[k]+(P.n||5);n++){const L=LEVELS[n-1],ok=!!save.done[n],b=el('button',(ok?'ok':L?'open':'soon')+((cur&&cur.n)===n?' cur':'')+(n===TOTAL?' fin':''),n===TOTAL&&!ok?'★':n);b.setAttribute('aria-label',(L?ok?L.name+', пройден':'Уровень '+n:'Уровень '+n+', скоро'));b.onclick=()=>L?show(L):soon(n);r.append(b)}d.append(r);box.append(d)});
  if(!q.end)box.append(el('p','pace','До финиша '+q.left+'. Если проходить по два в неделю, это примерно '+q.weeks+'.'));if(q.n){const b=el('button','link','Перенести прогресс на другое устройство');b.onclick=async()=>{const u=makeLink();try{await navigator.clipboard.writeText(u);b.textContent='Ссылка скопирована. Открой её на телефоне'}catch(e){const i=el('input','');i.value=u;i.readOnly=true;b.replaceWith(i);i.select()}};box.append(b)}$('mRoad').hidden=!roadReady(save.done)}
 function soon(n){cur={n};$('mName').textContent=n===TOTAL?'Финиш':'Уровень '+n;$('mPlace').textContent='Ещё строится';$('mFact').textContent='Научишься: '+CAN[n-1][0].toLowerCase()+CAN[n-1].slice(1)+'.';$('mWords').innerHTML='';$('mHear').hidden=true;$('mFresh').hidden=true;$('mPlay').hidden=true;list()}
 $('mRoad').onclick=e=>{e.currentTarget.blur();play(99,'keep')};$('mPlay').onclick=e=>{e.currentTarget.blur();play(cur.n)};$('mFresh').onclick=e=>{e.currentTarget.blur();play(cur.n,true)};
 return{scene,cam,
  open(s){save=s;on=true;paint();for(const p of pins)p.visible=seen(p.userData);show(LEVELS.find(L=>!save.done[L.n])||LEVELS[LEVELS.length-1]);yaw=ty-.9;pitch=tp;document.body.classList.add('atlas')},
  close(){on=false;audio.hush();document.body.classList.remove('atlas')},
  get on(){return on},
  down(e){drag={x:e.clientX,y:e.clientY,m:0}},
  move(e){if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;ty+=dx*.006;tp=T.MathUtils.clamp(tp+dy*.005,-1.2,1.2);drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY},
  up(e){if(drag&&drag.m<6&&e){const r=new T.Raycaster();r.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=r.intersectObjects([globe.children[0],...pins.filter(p=>p.visible)],true)[0];if(h&&h.object.parent.userData.n)show(h.object.parent.userData)}drag=null},
  step(dt){t+=dt;const k=1-Math.exp(-6*dt);yaw+=(ty-yaw)*k;pitch+=(tp-pitch)*k;globe.rotation.set(pitch,yaw,0,'XYZ');for(const p of pins)p.scale.setScalar(p.userData===cur?1.25+Math.sin(t*3)*.1:1);
   const a=innerWidth/innerHeight,tall=a<1;cam.aspect=a;cam.fov=tall?50:35;cam.position.set(0,0,tall?4.6:4.2);cam.setViewOffset(innerWidth,innerHeight,tall?0:-innerWidth*.08,tall?innerHeight*.25:0,innerWidth,innerHeight);cam.updateProjectionMatrix()}}}
