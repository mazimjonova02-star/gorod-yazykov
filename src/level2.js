import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// Уровень 2. Камера не поворачивается: самолёт летает над городом, а смотрим мы всегда с одной стороны.
const R=Math.random,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
export async function createLevel2(api){
 const{load,tell,ask,word,note,goal,audio,K,joy,touch,finish,later,mark,from,letter,hideLetter,baked,smooth}=api;
 const M=await load(['plane','hA','hB','hC','hR','hred','hblue','church','bridge','airport','cloud','chute','bird','kidA','kidB','kidC','pilot','fence','tree','grass','flowery','flowerw','crate']);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,400),bit=(o,n)=>o.getObjectByName(n);
 let sky;const FOG=new T.Color(0xf0bd92);scene.fog=new T.Fog(FOG,62,150);
 {const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#5d86b8');q.addColorStop(.45,'#e9b996');q.addColorStop(.62,'#ffd9a0');q.addColorStop(1,'#f0bd92');g.fillStyle=q;g.fillRect(0,0,4,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;sky=scene.background=t}
 const sun=new T.DirectionalLight(0xffc98c,3.3),off=V(-34,46,20);sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:150});sun.shadow.bias=-.0008;sun.shadow.normalBias=.06;scene.add(sun,sun.target,new T.HemisphereLight(0xbcd2f2,0x9a7358,1.35));
 const put=(n,x,y,z,r=0,s=1,p=scene)=>{const o=M[n].clone();o.position.set(x,y,z);o.rotation.y=r;o.scale.setScalar(s);p.add(o);return o};
 // город
 const riverZ=x=>10*Math.sin(x*.05+.6)-6,BR={x:22,z:riverZ(22)},CH={x:-42,z:-34},GR=[[-20,17],[-68,-40],[6,-40],[62,-22],[44,20]],
  RED={x:-60,z:riverZ(-60)+12},RED2={x:58,z:-54},BLUE={x:66,z:riverZ(66)+13},PARK={x:34,z:-46,r:13};
 const SX=300,SZ=260,OZ=-40,S=8,cv=document.createElement('canvas');cv.width=SX*S;cv.height=SZ*S;const g=cv.getContext('2d'),X=x=>(x+SX/2)*S,Z=z=>(z-OZ+SZ/2)*S;
 g.fillStyle='#a88a6c';g.fillRect(0,0,cv.width,cv.height);for(let i=0;i<26000;i++){g.fillStyle=R()<.5?'#00000010':'#ffffff12';g.fillRect(R()*cv.width,R()*cv.height,2+R()*7,2+R()*5)}
 for(let cx=-133.5;cx<140;cx+=21)for(let cz=-141.5;cz<32;cz+=19){g.fillStyle=['#8c8d4e','#939153','#a58e62','#83884a'][(R()*4)|0];g.globalAlpha=.8;g.beginPath();g.roundRect(X(cx-8.4),Z(cz-7.4),16.8*S,14.8*S,2*S);g.fill();g.globalAlpha=1;for(let i=0;i<60;i++){g.fillStyle=R()<.5?'#5f6b3530':'#c2ad7030';g.beginPath();g.arc(X(cx-8+R()*16),Z(cz-7+R()*14),R()*9,0,7);g.fill()}}
 const road=(x,z,w,h)=>{g.fillStyle='#8a7a6e';g.fillRect(X(x),Z(z),w*S,h*S)};
 for(let x=-144;x<150;x+=21)road(x-1.6,-170,3.2,204);for(let z=-160;z<32;z+=19)road(-150,z-1.5,300,3);
 g.fillStyle='#c9b79f';for(let x=-144;x<150;x+=21)for(let z=-168;z<34;z+=3)g.fillRect(X(x)-1,Z(z),2,S*1.2);
 const disc=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(X(x),Z(z),r*S,r*S,0,0,7);g.fill()};
 g.lineCap='round';for(const[w,c]of[[21,'#8d8a50'],[13.5,'#b79a74']]){g.strokeStyle=c;g.lineWidth=w*S;g.beginPath();for(let x=-150;x<=150;x+=3)g.lineTo(X(x),Z(riverZ(x)));g.stroke()}
 road(BR.x-1.8,BR.z-18,3.6,36);disc(PARK.x,PARK.z,PARK.r,'#7f8a48');disc(PARK.x,PARK.z,4,'#b99c74');disc(CH.x,CH.z,11,'#b9a184');
 for(const h of[RED,RED2,BLUE]){disc(h.x,h.z+3,7.5,'#7f8f45');g.fillStyle='#6f5136';for(let i=0;i<4;i++)g.fillRect(X(h.x-5),Z(h.z+4+i*1.3),4*S,.5*S)}
 for(const[x,z]of GR){disc(x,z,8,'#c3a37c')}
 g.fillStyle='#7b8a4a';g.fillRect(0,Z(31),cv.width,60*S);g.fillStyle='#75695f';g.fillRect(X(-70),Z(46),140*S,9*S);g.fillStyle='#f0e4cf';for(let x=-64;x<66;x+=7)g.fillRect(X(x),Z(50.2),3.4*S,.5*S);for(let i=0;i<5;i++){g.fillRect(X(-69),Z(47+i*1.6),4*S,.8*S);g.fillRect(X(65),Z(47+i*1.6),4*S,.8*S)}g.fillStyle='#8a7d70';g.fillRect(X(-28),Z(39),56*S,8*S);
 const gt=new T.CanvasTexture(cv);gt.colorSpace=T.SRGBColorSpace;gt.anisotropy=8;gt.flipY=true;const ground=new T.Mesh(new T.PlaneGeometry(SX,SZ),new T.MeshStandardMaterial({map:gt,roughness:.95}));ground.rotation.x=-Math.PI/2;ground.position.z=OZ;ground.receiveShadow=true;scene.add(ground);
 const wu={value:0};{const vs=[],ix=[];let i=0;for(let x=-150;x<=150;x+=2,i++){const z=riverZ(x);vs.push(x,.06,z-5.2,x,.06,z+5.2);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(vs,3));q.setIndex(ix);q.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:0x2f7fa6,roughness:.18,metalness:.1});m.onBeforeCompile=s=>{s.uniforms.uT=wu;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader='uniform float uT;varying vec3 vW;\nfloat h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat w1=n2(vec2(vW.x*.55-uT*.5,vW.z*1.9))*.6+n2(vec2(vW.x*1.4+uT*.7,vW.z*3.7+uT*.3))*.4;diffuseColor.rgb*=.75+w1*.6;diffuseColor.rgb+=smoothstep(.66,.74,w1)*vec3(.55,.45,.32);')};const r=new T.Mesh(q,m);r.receiveShadow=true;scene.add(r)}
 const near=(x,z,a,r)=>Math.hypot(x-a.x,z-a.z)<r,cells={};
 const plan=(n,x,z,r,s)=>{const k=n+Math.round(x/50)+'_'+Math.round(z/50);(cells[k]=cells[k]||{n,l:[]}).l.push([x,z,r,s])};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let cx=-133.5;cx<140;cx+=21)for(let cz=-141.5;cz<32;cz+=19)for(const[dx,dz,ry]of[[-5,-4.2,Math.PI],[1.2,-4.2,Math.PI],[6.4,-1,-Math.PI/2],[-5,4,0],[.8,4,0],[6.2,5,-Math.PI/2]]){const x=cx+dx,z=cz+dz;
  if(z>27||Math.abs(z-riverZ(x))<11||near(x,z,CH,13)||near(x,z,PARK,14.5)||Math.abs(x-BR.x)<4&&Math.abs(z-BR.z)<18||[RED,RED2,BLUE].some(h=>near(x,z,h,11.5))||GR.some(q=>Math.hypot(x-q[0],z-q[1])<9.5))continue;
  const q=rnd();if(q<.1){plan('tree',x,z,q*60,.75);continue}plan(q<.36?'hA':q<.6?'hB':q<.86?'hC':'hR',x,z,ry,1)}
 for(let i=0;i<46;i++){const a=rnd()*6.28,d=5+rnd()*8;plan('tree',PARK.x+Math.cos(a)*d,PARK.z+Math.sin(a)*d,rnd()*6,.7+rnd()*.4)}for(let x=-140;x<140;x+=9.5)for(const s of[-1,1]){const px=x+rnd()*3,z=riverZ(px)+s*8.6;if(Math.abs(px-BR.x)<6||near(px,z,RED,7))continue;plan('tree',px,z,rnd()*6,.62+rnd()*.3)}for(let i=0;i<24;i++)plan('tree',(rnd()-.5)*230,33+rnd()*4+(rnd()<.5?26:0),rnd()*6,.8+rnd()*.4);
 {const d=new T.Object3D();for(const k in cells){const{n,l}=cells[k];for(const ch of M[n].children){const m=new T.InstancedMesh(ch.geometry,baked,l.length);l.forEach(([x,z,r,s],i)=>{d.position.set(x,0,z);d.rotation.set(0,r,0);d.scale.setScalar(s);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;scene.add(m)}}}
 put('church',CH.x,0,CH.z,0,1.25);put('bridge',BR.x,0,BR.z,.0,1.12);put('airport',0,0,36,0,1);put('hred',RED.x,0,RED.z-2,0,1.35);put('hred',RED2.x,0,RED2.z-2,0,1.35);put('hblue',BLUE.x,0,BLUE.z-2,0,1.35);
 for(const h of[RED,RED2,BLUE]){for(let i=0;i<4;i++)put('fence',h.x-6+i*3,0,h.z+9.6,0,1);for(let i=0;i<14;i++)put(i%2?'flowery':'flowerw',h.x+1+R()*5,0,h.z+3.5+R()*5,R()*6,2.6)}
 const clouds=[...Array(9)].map((_,i)=>{const c=put('cloud',-110+i*29,27+R()*4,-118+R()*150,R()*6,2.2+R()*1.6);c.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material=cloudMat}});return c});
 // дети в городе
 const kid=(n,x,y,z,r,s,p=scene)=>{const o=put(n,x,y,z,r,s,p);o.userData={ph:R()*6,joy:0,x,y,z};kids.push(o);return o},kids=[];
 const groups=GR.map(([x,z],i)=>{const l=[['kidA',-2.2,0],['kidB',0,1.3],['kidC',2.3,-.2]].map(([n,a,b])=>kid(n,x+a,0,z+b,(R()-.5)*.6,2.1));const ring=new T.Mesh(new T.RingGeometry(6.4,7,56),new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.09,z);ring.visible=false;scene.add(ring);return{x,z,l,ring,done:false}});
 const peter=kid('kidC',RED.x+2.6,0,RED.z+6.4,0,2.1);peter.visible=false;
 // самолёт
 const plane=put('plane',-44,1.68,50.5,Math.PI/2,1),fl={yaw:Math.PI/2,v:V(),bank:0,on:false,wig:0,pitch:0};const props=[0,1,2,3].map(i=>bit(plane,'prop'+i));let rpm=2;
 const blur=props.map(p=>{const d=new T.Mesh(new T.CircleGeometry(.8,24),new T.MeshBasicMaterial({color:0xfff3dc,transparent:true,opacity:.0,depthWrite:false,side:T.DoubleSide}));p.add(d);d.position.z=.03;return d});
 const birds=[...Array(9)].map((_,i)=>{const b=put('bird',-31+(i%3)*1.7+R(),.12,48.4+(i/3|0)*1.8+R()*.5,R()*6,2);b.userData={ph:R()*6,fly:0,a:R()*6.28};return b});
 const chutes=[];
 // сцена у забора, далеко от города
 const set=new T.Group();set.position.set(0,0,420);scene.add(set);
 {const gm=new T.Mesh(new T.CircleGeometry(150,48),new T.MeshStandardMaterial({color:0x7d8a48,roughness:1}));gm.rotation.x=-Math.PI/2;gm.receiveShadow=true;set.add(gm);const pv=new T.Mesh(new T.PlaneGeometry(90,16),new T.MeshStandardMaterial({color:0x8d8173,roughness:.95}));pv.rotation.x=-Math.PI/2;pv.position.set(0,.02,-17);pv.receiveShadow=true;set.add(pv);
  for(let i=-3;i<1;i++)put('fence',.35,0,i*3+1.4,Math.PI/2,1,set);const p2=put('plane',-7.5,4.05,-16,.75,2.4,set);p2.rotation.x=0;put('airport',20,0,-46,0,2,set);for(let i=0;i<9;i++)put(['hA','hB','hC'][i%3],-44+i*7-(i>4?-20:0),0,-52-(i%2)*5,0,2,set);
  put('tree',7.2,0,-7.5,1,1.15,set);put('tree',-14,0,-34,2,1.3,set);put('crate',-3.4,0,-2.2,.4,1,set);for(let i=0;i<(touch?120:420);i++){const x=(R()-.5)*22,z=-8+R()*13;if(Math.abs(x-.3)<.5&&R()<.4)continue;put('grass',x,0,z,R()*6,.6+R()*.7,set)}for(let i=0;i<70;i++){const x=(R()-.5)*20;if(Math.abs(x)<2.4)continue;put(i%2?'flowery':'flowerw',x,0,-7+R()*11,R()*6,1+R()*.5,set)}}
 const me=put('pilot',-1.25,0,.55,Math.PI/2-.12,1,set),anna=kid('kidA',1.35,0,.75,-Math.PI/2+.25,1,set),max=kid('kidB',2.25,0,.1,-Math.PI/2+.45,1.06,set);
 const candy=put('chute',0,0,0,0,.45,set);candy.visible=false;
 // указатель
 const arrow=(()=>{const sh=new T.Shape();[[0,.42],[.3,-.2],[0,-.05],[-.3,-.2]].forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));const m=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:0xff7a1c,side:T.DoubleSide,fog:false,depthTest:false,transparent:true}));m.scale.setScalar(4.2);m.rotation.x=-Math.PI/2;m.renderOrder=9;m.visible=false;scene.add(m);return m})();
 let cine={p:V(-51,5.6,64),l:V(-37,2.2,50)},target=null,since=0,said=0,hinted=false,wrong=0,T_=0,zone=null,inZone=null;const cl=V(-37,2.2,50);cam.position.copy(cine.p);
 const wait=s=>new Promise(r=>later(s,r)),dist=(x,z)=>Math.hypot(plane.position.x-x,plane.position.z-z);
 const places={river:{at:()=>[plane.position.x,riverZ(plane.position.x)],r:4.5},bridge:{at:()=>[BR.x,BR.z],r:7.5},church:{at:()=>[CH.x,CH.z],r:9}};
 const flyTo=(at,r)=>new Promise(ok=>{target={at,r,ok};since=T_;said=T_;hinted=false});
 async function find(n,id){await tell(id);goal(n==='river'?'Послушай и найди: river':'Послушай и найди: '+n);await flyTo(places[n].at,places[n].r);fl.hold=n==='river'?[plane.position.x,riverZ(plane.position.x)]:places[n].at();audio.pick();await tell('p6');const o={river:['река','I see the r _ _ _ _',/river|rover|reaver|liver/],bridge:['мост','I see the b _ _ _ _ _',/bridge|ridge|breach|britch/],church:['церковь','I see the c _ _ _ _ _',/church|search|chart/]}[n];await ask('I see the '+n,'Я вижу '+{river:'реку',bridge:'мост',church:'церковь'}[n],o[2],'t_'+n,{g:o[1]});fl.hold=null;word(n,o[0]);note(n,o[0],'','t_'+n)}
 function drop(x,z,n=5){audio.whoosh();for(let i=0;i<n;i++)later(i*.22,()=>{const c=put('chute',plane.position.x,plane.position.y-1,plane.position.z,R()*6,1.35);c.userData={t:0,d:3.4+R()*.8,a:c.position.clone(),b:V(x+(R()-.5)*6,.0,z+(R()-.5)*4),ph:R()*6};chutes.push(c)})}
 const group=()=>groups.filter(q=>!q.done).sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0];
 async function story(){
  if(from<1){await wait(1);await tell('p1');await tell('p2');await ask('I am ready','Я готова',/ready|red|really|reading/,'t_ready');word('ready','готова');note('ready','готов','','t_ready');
  await tell('p3');await ask('Go away!','Помнишь? Уходите!',/away|go a way|\bgo\b/,'t_away',{g:'Go a _ _ _!'});for(const b of birds)b.userData.fly=.01;audio.patter();await wait(1.6);
  await tell('p4');await ask("Let's fly!",'Полетели!',/fly|flight|\bfli|lets|let's/,'t_fly');note("let's fly",'полетели','','t_fly');goal('');audio.engine(1);rpm=34;await wait(1.2);
  cine={p:V(-24,6.5,73),l:V(-20,3,50),track:true};fl.go=true;await wait(5.2);fl.go=false;cine=null;fl.on=true;
  await find('river','p5');await find('bridge','p7');await find('church','p8');goal('');await tell('p10');mark(1)}else{audio.engine(1);rpm=34;cine=null;fl.on=true;plane.position.y=14}
  if(from<2){
  await api.fade(()=>{fl.on=false;audio.engine(.0);cine={p:V(-.15,1.75,424.6),l:V(.15,1.02,420)};cam.position.copy(cine.p);cl.copy(cine.l)});
  goal('Поговори с детьми');await wait(.6);await tell('k1');await ask('My name is …','Меня зовут … Скажи своё имя',/name|\bi'?m\b|\bi am\b|\bmy\b/,'t_name');note('my name is','меня зовут','','t_name');
  await tell('k2');await ask('Are you hungry?','Вы голодные?',/hungry|hungary|angry|hangry|hunger/,'t_hungry',{g:'Are you h _ _ _ _ _?'});word('hungry','голодный');note('hungry','голодный','','t_hungry');
  await tell('k3');await ask('I have candy','У меня есть конфеты',/cand|kend|handy|sandy|can de|can d/,'t_candy');candy.visible=true;candy.position.set(-.55,.62,.62);later(.1,()=>{candy.userData.give=1});word('candy','конфеты');note('candy','конфеты','','t_candy');anna.userData.joy=max.userData.joy=3;audio.pick();
  await tell('k4');await tell('k5');await ask('Look at my wings!','Смотрите на мои крылья!',/wing|win\b|queen|rings|look at my/,'t_wings');word('wings','крылья');note('wings','крылья','','t_wings');anna.userData.joy=max.userData.joy=2.5;await tell('k6');mark(2)}
  if(from<3){
  await api.fade(()=>{fl.hold=null;fl.lock=false;plane.position.set(0,15,34);fl.v.set(0,0,-9);fl.yaw=Math.PI;fl.on=true;audio.engine(1);cine=null;snap=true});
  await tell('p11');goal('Сбрось конфеты детям: 0 из 5');let n=0,first=true;
  while(n<5){const q=await new Promise(ok=>{zone=ok});if(first){first=false;fl.hold=[q.x,q.z];await ask('Look at my wings!','Покачай крыльями, чтобы дети узнали тебя',/wing|win\b|queen|rings|look/,'t_wings',{g:'Look at my w _ _ _ _!'});fl.wig=2.2;for(const k of q.l)k.userData.joy=3;await wait(1.6)}
   await new Promise(ok=>{fl.hold=[q.x,q.z];const go=()=>ask('Drop the candy!','Сбрось конфеты!',/drop|crop|trop|\btop\b|candy|dropped/,'t_drop',{}).then(()=>{if(dist(q.x,q.z)<17)ok();else{api.heard('Далеко. Подлети к детям и скажи ещё раз');go()}});go()});
   fl.hold=null;q.done=true;q.ring.visible=false;n++;drop(q.x,q.z);for(const k of q.l)later(1.6,()=>k.userData.joy=9);if(n===1){word('drop','сбросить');note('drop','сбросить','','t_drop')}goal('Сбрось конфеты детям: '+n+' из 5');audio.pick();await wait(1.2)}
  await wait(2);await tell('p12');mark(3)}else{plane.position.set(0,14,20);snap=true}
  await tell('p13');goal('Прочитай письмо и найди дом');note('letter','письмо','','let');note('house','дом','','let');note('near the river','рядом с рекой','','let');await letter();
  peter.visible=true;house=true;await flyTo(()=>[RED.x,RED.z+3],8);house=false;fl.hold=[RED.x,RED.z+2];audio.pick();goal('Подпиши конфеты');await tell('p16');await ask('For Peter','Для Питера. Напиши это',/for peter|4 peter|four peter|for piter/,'t_for',{write:true});
  await ask('Drop the candy!','Сбрось конфеты!',/drop|crop|trop|\btop\b|candy/,'t_drop',{g:'D _ _ _ the c _ _ _ _!'});fl.lock=true;drop(RED.x+1,RED.z+6,4);goal('');hideLetter();later(1.5,()=>peter.userData.joy=14);await wait(3.4);
  cine={p:V(RED.x+4,6,RED.z+25),l:V(RED.x+2,3.2,RED.z+3)};await tell('k7');await tell('p17');await tell('p18');await tell('p19');
  await api.fade(()=>{fl.on=false;audio.engine(0);cine={p:V(-.15,1.75,424.6),l:V(.15,1.02,420)};cam.position.copy(cine.p);cl.copy(cine.l)});
  await tell('k8');await ask('¡De nada!','не за что (по-испански)',/nada|nata|denada|not a|nothin/,'t_nada',{lang:'es-ES'});note('¡de nada!','не за что','','t_nada');anna.userData.joy=max.userData.joy=99;me.userData.wave=1;audio.pick();await wait(2.6);finish()}
 let house=false,snap=false;const tmp=V();
 function step(dt){T_+=dt;wu.value=T_;const p=plane.position,asp=innerWidth/innerHeight,tall=asp<1;if(cam.aspect!==asp){cam.aspect=asp;cam.fov=tall?66:42;cam.updateProjectionMatrix()}
  rpm=lerp(rpm,fl.on||fl.go?34:rpm>20?34:3,1-Math.exp(-2*dt));for(const q of props)q.rotation.z+=rpm*dt;for(const b of blur)b.material.opacity=clamp((rpm-15)/60,0,.22);
  if(fl.go){fl.v.x=Math.min(17,fl.v.x+6.5*dt);p.x+=fl.v.x*dt;const up=clamp((fl.v.x-13)/4,0,1);p.y=Math.min(15,p.y+up*4.4*dt);fl.pitch=lerp(fl.pitch,up*.24,1-Math.exp(-3*dt));plane.rotation.set(-fl.pitch,Math.PI/2,0,'YXZ')}
  else if(fl.on){let ix=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x,iz=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+joy.y,il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il;il=1}
   if(fl.hold&&(il<.15||fl.lock)){ix=fl.hold[0]-p.x;iz=fl.hold[1]-p.z;const d=Math.hypot(ix,iz)||1;const a=Math.atan2(ix,iz)+1.25*clamp(1.6-d/9,0,1.2);ix=Math.sin(a);iz=Math.cos(a);il=1}
   if(p.x>80)ix=-1;if(p.x<-80)ix=1;if(p.z>42)iz=-1;if(p.z<-66)iz=1;if(Math.abs(p.x)>80||p.z>42||p.z<-66)il=1;const boost=K.ShiftLeft||K.ShiftRight?1.45:1;
   if(il>.15){const want=Math.atan2(ix,iz);let d=want-fl.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const t=clamp(d*3.2,-2.3,2.3);fl.yaw+=t*dt;fl.bank=lerp(fl.bank,-t*.3,1-Math.exp(-5*dt))}else fl.bank=lerp(fl.bank,0,1-Math.exp(-4*dt));
   fl.sp=lerp(fl.sp||9,il>.15?14*boost:7,1-Math.exp(-2*dt));p.x+=Math.sin(fl.yaw)*fl.sp*dt;p.z+=Math.cos(fl.yaw)*fl.sp*dt;p.y=lerp(p.y,14+Math.sin(T_*.9)*.35,1-Math.exp(-2*dt));fl.wig=Math.max(0,fl.wig-dt);plane.rotation.set(-.02,fl.yaw,fl.bank+(fl.wig>0?Math.sin(T_*9)*.5*Math.min(1,fl.wig):0),'YXZ')}
  if(cine&&cine.track){cine.l.set(p.x+3,p.y*.9+1,p.z);cine.p.x=p.x*.55-6}
  // цели
  let at=null;if(fl.on&&!cine){if(target){const[x,z]=target.at();at=[x,z];const d=dist(x,z);if(d<target.r){const t=target;target=null;at=null;t.ok()}else{
     if(!audio.busy()&&T_-said>7){said=T_;const dx=x-p.x,dz=z-p.z;if(!house)api.line(Math.abs(dx)>Math.abs(dz)?(dx>0?'dr':'dl'):(dz>0?'db':'df'),true)}
     if(!house&&T_>wrong&&!audio.busy()){const q=target.at===places.church.at?dist(BR.x,BR.z)<6&&'p9b':target.at===places.bridge.at?dist(CH.x,CH.z)<8&&'p9c':null;if(q){wrong=T_+14;said=T_;api.line(q,true)}}
     if(house&&T_>wrong&&!audio.busy()){const q=dist(BLUE.x,BLUE.z+3)<8?'p14':dist(RED2.x,RED2.z+3)<8?'p15':null;if(q){wrong=T_+9;api.line(q,true)}}
     if(!hinted&&T_-since<(house?45:16))at=null}}
   else if(zone){const q=group();if(q){at=[q.x,q.z];q.ring.visible=true;if(dist(q.x,q.z)<11){const z=zone;zone=null;z(q)}}}}
  for(const q of groups)if(q.ring.visible){const s=1+Math.sin(T_*3)*.05;q.ring.scale.set(s,s,1)}
  arrow.visible=!!at;if(at){const a=Math.atan2(at[0]-p.x,at[1]-p.z),k=7.6+Math.sin(T_*4)*.5;arrow.position.set(p.x+Math.sin(a)*k,p.y,p.z+Math.cos(a)*k);arrow.rotation.set(-Math.PI/2,0,a+Math.PI,'XYZ')}
  for(let i=chutes.length-1;i>=0;i--){const c=chutes[i],u=c.userData;u.t+=dt;const k=Math.min(1,u.t/u.d);c.position.lerpVectors(u.a,u.b,k);c.position.y=u.a.y*(1-k)+Math.max(0,.0);const o=Math.min(1,u.t*2.5);c.scale.set(1.35*o,1.35*(.5+.5*o),1.35*o);c.position.x+=Math.sin(T_*2+u.ph)*.5*(1-k);c.rotation.z=Math.sin(T_*2.2+u.ph)*.16*(1-k);if(u.t>u.d+5){scene.remove(c);chutes.splice(i,1)}}
  for(const o of kids){if(!o.visible)continue;const u=o.userData;u.joy=Math.max(0,u.joy-dt);const j=u.joy>0?1:0,b=T_*8+u.ph,far=o.parent===scene;o.position.y=u.y+j*Math.abs(Math.sin(b))*.16*o.scale.x;const w=far||j;bit(o,'armL').rotation.x=w?-2.6+Math.sin(b*.8)*.3:Math.sin(T_*1.3+u.ph)*.06;bit(o,'armL').rotation.z=w?Math.sin(b*.7)*.35:0;bit(o,'armR').rotation.x=j?-2.6-Math.sin(b*.8)*.3:Math.sin(T_*1.3+u.ph)*.06;bit(o,'head').rotation.y=Math.sin(T_*.7+u.ph)*.14;bit(o,'head').rotation.x=far?-.35:Math.sin(T_*.5+u.ph)*.04;bit(o,'body').rotation.z=Math.sin(T_*.9+u.ph)*.012}
  bit(me,'head').rotation.y=Math.sin(T_*.6)*.08;bit(me,'head').rotation.x=.12;bit(me,'armR').rotation.x=me.userData.wave?-2.5+Math.sin(T_*6)*.3:candy.userData.give&&candy.userData.give<9?-1.15:0;
  if(candy.userData.give&&candy.visible){const u=candy.userData;u.give+=dt;const k=clamp((u.give-1.6)/1.4,0,1);candy.position.set(lerp(-.62,1.02,k),lerp(.98,.6,k)+Math.sin(k*Math.PI)*.35,lerp(.5,.72,k));candy.scale.setScalar(.34);if(u.give>9)candy.visible=false}
  for(const b of birds){const u=b.userData;if(u.fly){u.fly+=dt;const s=u.fly;b.position.x+=Math.cos(u.a)*5*dt;b.position.z+=(Math.sin(u.a)*3-4)*dt;b.position.y+=5.5*dt;b.rotation.y=Math.atan2(Math.cos(u.a),Math.sin(u.a)*.6-.8);const f=Math.sin(T_*22+u.ph)*.9;bit(b,'wL').rotation.z=f;bit(b,'wR').rotation.z=-f;if(s>5)b.visible=false}else{bit(b,'wL').rotation.z=-1.1;bit(b,'wR').rotation.z=1.1;b.position.y=.2+Math.max(0,Math.sin(T_*5+u.ph)-.85)*1.4}}
  for(const c of clouds){c.position.x+=dt*1.1;if(c.position.x>135)c.position.x=-135}
  if(cine){const k=1-Math.exp(-2.4*dt);cam.position.lerp(cine.p,k);if(tall&&cine.p.z>400)cam.position.z=cine.p.z+2;cl.lerp(cine.l,k)}else{const h=tall?1.25:1,k=snap?1:1-Math.exp(-3*dt);snap=false;tmp.set(clamp(p.x,-66,66),p.y+24*h,p.z+25*h);cam.position.lerp(tmp,k);cl.lerp(tmp.set(clamp(p.x,-66,66),p.y-6,p.z-4.5),k)}cam.lookAt(cl);
  const f=cine?cl:p;scene.background=cine?sky:FOG;sun.target.position.set(Math.round(f.x),0,Math.round(f.z));sun.position.copy(sun.target.position).add(off)}
 return{scene,cam,step,story,hint(){hinted=true},get dbg(){return{x:plane.position.x,z:plane.position.z,target:target&&target.at(),zone:!!zone,groups:groups.map(q=>[q.x,q.z,q.done])}},warp(x,z){plane.position.x=x;plane.position.z=z}}}
const cloudMat=new T.MeshStandardMaterial({color:0xfff1e2,roughness:1,transparent:true,opacity:.86,emissive:0xffd9b8,emissiveIntensity:.18});
