import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import L1 from './lines.json';
import L2 from './lines2.json';
import L3 from './lines3.json';
import {createLevel2} from './level2.js';
import {createLevel3} from './level3.js';
import L4 from './lines4.json';
import {lean,bump,wall} from './people.js';
import {createLevel4} from './level4.js';
import L5 from './lines5.json';
import {createLevel5} from './level5.js';
import L6 from './lines6.json';
import {createLevel6} from './level6.js';
import L9 from './lines9.json';
import {createRoad} from './road.js';
import L7 from './lines7.json';
import {createLevel7} from './level7.js';
import L8 from './lines8.json';
import {createLevel8} from './level8.js';
import L10 from './lines9b.json';
import {createLevel9} from './level9.js';
import L11 from './lines10.json';
import {createLevel10} from './level10.js';
import L12 from './lines11.json';
import {createLevel11} from './level11.js';
import L13 from './lines12.json';
import {createLevel12} from './level12.js';
import L14 from './lines13.json';
import L15 from './lines14.json';
import L16 from './lines15.json';
import {createLevel15} from './level15.js';
import {createLevel14} from './level14.js';
import {createLevel13} from './level13.js';
//NEWIMPORTS
import J24 from './lines24.json';
import {createLevel24} from './level24.js';
import J23 from './lines23.json';
import {createLevel23} from './level23.js';
import J22 from './lines22.json';
import {createLevel22} from './level22.js';
import J21 from './lines21.json';
import {createLevel21} from './level21.js';
import J20 from './lines20.json';
import {createLevel20} from './level20.js';
import J19 from './lines19.json';
import {createLevel19} from './level19.js';
import J18 from './lines18.json';
import {createLevel18} from './level18.js';
import J17 from './lines17.json';
import {createLevel17} from './level17.js';
import J16 from './lines16.json';
import {createLevel16} from './level16.js';
import {audio} from './audio.js';
import J25 from './lines25.json';
import * as Dict from './dict.js';
import * as Day from './day.js';
import {createTalk} from './talk.js';
import {createSchool} from './school.js';
import {roadReady} from './road.js';
import {createMap} from './map.js';
import {load,finish,setMid,readLink} from './save.js';
import {createEars} from './ears.js';
import {norm,like} from './match.js';
const L={/*NEWL*/...J25,...J24,...J23,...J22,...J21,...J20,...J19,...J18,...J17,...J16,...L1,...L2,...L3,...L4,...L5,...L6,...L7,...L8,...L10,...L11,...L12,...L13,...L14,...L15,...L16,...L9};let game=null;
const $=i=>document.getElementById(i), R=Math.random, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp;
const touch=matchMedia('(pointer:coarse)').matches;
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(55,1,.1,600);
let quality=1,slow=0;
// свечение фонарей и луны; на телефоне рисуем без него
const comp=touch?null:new EffectComposer(ren,new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4})),rp=comp&&new RenderPass(scene,cam),bloom=comp&&new UnrealBloomPass(new T.Vector2(8,8),.42,.65,.9);
if(comp){comp.addPass(rp);comp.addPass(bloom);comp.addPass(new OutputPass())}
function draw(sc=game?game.scene:scene,c=game?game.cam:cam){if(!comp)return ren.render(sc,c);rp.scene=sc;rp.camera=c;comp.render()}
function size(){ren.setPixelRatio(Math.min(devicePixelRatio,1.25)*quality);ren.setSize(innerWidth,innerHeight,false);if(comp){comp.setPixelRatio(ren.getPixelRatio());comp.setSize(innerWidth,innerHeight)}cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?68:55;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
// земля
// 0 = тропа и двор, 1 = трава
const pathX=z=>Math.sin(z*.32)*1.1,grassAt=(x,z)=>{const w=z>10?3.3+Math.max(0,z-26)*.16:5.5,d=Math.abs(x-pathX(z)*(z>10?1:0))+Math.sin(x*2.1+z*1.3)*.35+Math.sin(z*.9)*.4;let g=T.MathUtils.smoothstep(d,w,w+1.6);if(z<10&&z>-7&&x<3&&x>-14)g*=.25;return z>52?1:g};
const height=(x,z)=>{const d=Math.hypot(x,z-8),k=clamp((d-34)/40,0,1);return k*(Math.sin(x*.09)*1.3+Math.cos(z*.075+x*.03)*1.6+1.2)+Math.sin(x*.7)*Math.cos(z*.6)*.035};
const tm=Object.assign((()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#b9b9b9';g.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const v=140+R()*110|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(R()*256,R()*256,1+R()*2.5,1+R()*1.5)}return new T.CanvasTexture(c)})(),{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,colorSpace:T.SRGBColorSpace});tm.repeat.set(70,70);
{const g=new T.PlaneGeometry(320,320,260,260);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z));const n=.5+.5*Math.sin(x*.13)*Math.cos(z*.11),g=grassAt(x,z);c.push(lerp(lerp(.36,.47,n),.09,g),lerp(lerp(.2,.27,n),.15,g),lerp(lerp(.105,.15,n),.055,g))}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,map:tm}));m.receiveShadow=true;scene.add(m)}
// небо и свет
const sky={top:{value:new T.Color(0x050b1c)},mid:{value:new T.Color(0x0d2440)},low:{value:new T.Color(0x1f3d57)}};
const N={top:new T.Color(0x050c22),mid:new T.Color(0x0c2350),low:new T.Color(0x2c4f78),fog:new T.Color(0x152d4c)},D={top:new T.Color(0x3d3f7d),mid:new T.Color(0xc2607e),low:new T.Color(0xffb066),fog:new T.Color(0xe59a70)};
const dome=new T.Mesh(new T.SphereGeometry(400,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:sky,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 top,mid,low;void main(){float h=max(p.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.22,h));c=mix(c,top,smoothstep(.15,.7,h));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));scene.add(dome);
const sg=new T.BufferGeometry();{const a=[];for(let i=0;i<1400;i++){const v=V(R()*2-1,R()*.95+.05,R()*2-1).normalize().multiplyScalar(380);a.push(v.x,v.y,v.z)}sg.setAttribute('position',new T.Float32BufferAttribute(a,3))}
const stars=new T.Points(sg,new T.PointsMaterial({color:0xfff2d8,size:1.7,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));scene.add(stars);
const disc=(r,c)=>{const m=new T.Mesh(new T.CircleGeometry(r,48),new T.MeshBasicMaterial({color:c,fog:false,transparent:true,toneMapped:false}));scene.add(m);return m};
const moon=disc(13,new T.Color(1.35,1.12,.76)),sun=disc(42,0xffe3a8);
scene.fog=new T.FogExp2(N.fog.clone(),.017);
const hemi=new T.HemisphereLight(0x7ea6d8,0x3a2a25,.75),key=new T.DirectionalLight(0xa9c6ff,1.25);key.castShadow=true;key.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);Object.assign(key.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:130});key.shadow.bias=-.0006;key.shadow.normalBias=.04;scene.add(hemi,key,key.target);
const fill=new T.DirectionalLight(0xffcf9a,0);scene.add(fill,fill.target); // мягкий свет от камеры, чтобы ночью героиня не была чёрным силуэтом
let day=0;function setDay(d){day=d;for(const k of['top','mid','low'])sky[k].value.lerpColors(N[k],D[k],d);scene.fog.color.lerpColors(N.fog,D.fog,d);scene.fog.density=lerp(.017,.0085,d);stars.material.opacity=1-d;moon.material.opacity=1-d;hemi.intensity=lerp(.62,1.5,d);hemi.color.setHex(0x7ea6d8).lerp(new T.Color(0xffc9a8),d);key.color.setHex(0xa9c6ff).lerp(new T.Color(0xffb377),d);key.intensity=lerp(1.25,3.4,d);ren.toneMappingExposure=lerp(1.15,1,d)}
const lamp=new T.PointLight(0xffa552,0,19,1.15);scene.add(lamp);
// модели
const glowU={value:1.5};
const NOISE='float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
const baked=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
baked.onBeforeCompile=s=>{s.vertexShader='attribute float glow;varying float vG;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=glow;vO=position;');s.uniforms.uGlow=glowU;s.fragmentShader='uniform float uGlow;varying float vG;varying vec3 vO;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(vG<.5)diffuseColor.rgb*=.8+.26*n3(vO*vec3(5.,2.2,5.))+.16*n3(vO*vec3(21.,9.,21.));').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vG*uGlow;')};
const wind={value:0},grassMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide});
const wheatMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,emissive:0xff8a20,emissiveIntensity:.035});
grassMat.onBeforeCompile=wheatMat.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*.45+instanceMatrix[3].z*.3;\n#endif\ntransformed.x+=sin(uT*1.7+ph)*.13*position.y*position.y;')};
function bake(root){const out=new T.Group();root.updateMatrixWorld(true);for(const n of [...root.children]){const gs=[],inv=n.matrixWorld.clone().invert();n.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));const c=m.material.color,e=m.material.emissive,gl=e&&(e.r+e.g+e.b)>.01?1:0,k=g.attributes.position.count,a=new Float32Array(k*3),b=new Float32Array(k).fill(gl);for(let i=0;i<k;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('glow',new T.BufferAttribute(b,1));gs.push(g)});if(!gs.length)continue;const m=new T.Mesh(mergeGeometries(gs),baked);m.name=n.name;m.position.copy(n.position);m.castShadow=m.receiveShadow=true;out.add(m)}return out}
const M={},names=['hero','farmer','emu','truck','house','windmill','gate','fence','wheat','feather','bullets','radio','tree','rock','bigtree','grass','flowerw','flowery','flowerv','lantern','post','crate'];
const ld=new GLTFLoader();let got=0;
const loadM=n=>M[n]?M[n]:ld.loadAsync('models/'+n+'.glb').then(g=>M[n]=bake(g.scene));
await Promise.all(names.map(async n=>{await loadM(n);$('load').style.width=(++got/names.length*100)+'%'}));
const put=(n,x,z,r=0,s=1)=>{const o=M[n].clone();o.position.set(x,height(x,z),z);o.rotation.y=r;o.scale.setScalar(s);scene.add(o);return o};
const bit=(o,n)=>o.getObjectByName(n);
function inst(n,list,mat){const g=M[n].children[0].geometry,m=new T.InstancedMesh(g,mat||baked,list.length),d=new T.Object3D();list.forEach(([x,z,r=0,s=1],i)=>{d.position.set(x,height(x,z),z);d.rotation.set(0,r,0);d.scale.setScalar(s);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m}
const solid=[];
const truck=put('truck',4.2,33,-.5);solid.push([4.2,33,2.1]);
const HS=1.2;put('house',-11.5,-11,.3,HS);solid.push([-11.5,-11.6,5]);const mill=put('windmill',9,-17,.2);solid.push([9,-17,1.5]);
{const f=[];for(let i=0;i<11;i++){f.push([1.6+i*3,10]);f.push([-1.6-(i+1)*3,10])}for(let i=0;i<13;i++){f.push([34.6,10-i*3,Math.PI/2]);f.push([-34.6,10-i*3,Math.PI/2])}for(let i=0;i<5;i++)f.push([-5.6-i*.12,26-i*3.05,Math.PI/2+.04]);inst('fence',f)}
const gate=put('gate',-1.5,10);let gateOpen=0,gateT=0;
{const t=[],r=[];while(t.length<46){const a=R()*6.28,d=42+R()*75;t.push([Math.cos(a)*d,8+Math.sin(a)*d,R()*6,.8+R()*.8])}t.push([-12,22,1,1.1],[-18,16,2,1.3],[24,-26,3,1.2],[-24,-3,4,1.1],[-20,-22,0,1.3]);t.slice(-5).forEach(q=>solid.push([q[0],q[1],.5]));inst('tree',t);r.push([-5.4,36.4,1,1.15],[-3.9,31.8,3,.8],[-7,30,2,1.1],[6.5,37.5,4,.9]);while(r.length<60){const a=R()*6.28,d=16+R()*60;const x=Math.cos(a)*d,z=16+Math.sin(a)*d;if(z<11&&Math.abs(x)<34||grassAt(x,z)<.9||x>6&&z<33)continue;r.push([x,z,R()*6,.4+R()])}inst('rock',r)}
// дерево, фонари, трава и цветы вдоль дороги
put('bigtree',-6.6,33.5,.6,1.05);solid.push([-6.6,33.5,1]);put('post',-4.7,26.3,.25);solid.push([-4.7,26.3,.25]);
const crate=put('crate',3.2,35.3,.35,1.0);put('lantern',2.35,35.55,.5);put('lantern',-4.4,21.6,0);put('lantern',2.6,10.7,0,.9);
const spots=[[-3.9,2.2,26.5,9,13],[2.3,.65,35.7,7,9],[-4.2,.6,21.8,6,8],[-9.2,2.6,-4.6,8,14]].map(([x,y,z,i,d])=>{const l=new T.PointLight(0xffa04a,i,d,1.35);l.position.set(x,y+height(x,z),z);l.userData.i=i;scene.add(l);return l});
// гирлянда от столба к дому
{const g=[],a=V(-4.5,3,12),b=V(-8.6,3.6,-7.4);for(let i=0;i<=22;i++){const t=i/22,q=a.clone().lerp(b,t);q.y-=Math.sin(Math.PI*((t*2)%1))*.7;g.push(q)}const bm=new T.InstancedMesh(new T.SphereGeometry(.055,8,6),new T.MeshBasicMaterial({color:new T.Color(1.9,.95,.32)}),g.length),o=new T.Object3D();g.forEach((q,i)=>{o.position.copy(q);o.updateMatrix();bm.setMatrixAt(i,o.matrix)});scene.add(bm);const tu=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(g),60,.012,4),new T.MeshStandardMaterial({color:0x1a120c}));scene.add(tu);for(const q of[a,b.clone().lerp(a,.5)]){const m=new T.Mesh(new T.CylinderGeometry(.06,.08,q.y+.1,8),new T.MeshStandardMaterial({color:0x4a2b18}));m.position.set(q.x,q.y/2,q.z);m.castShadow=true;scene.add(m)}}
{const gr=[],fl=[[],[],[]],N=touch?1500:5200;for(let i=0;i<N*3&&gr.length<N;i++){const near=i%3,x=near?(R()-.5)*30:(R()-.5)*70,z=near?11+R()*32:-24+R()*76;if(x>6.8&&z<34&&z>-10||grassAt(x,z)<.55||Math.hypot(x+11.5,z+11.6)<5.5)continue;gr.push([x,z,R()*6,.7+R()*.9])}
 inst('grass',gr,grassMat).castShadow=false;const cl=[];for(let i=0;i<34;i++){const z=12+R()*29,s=R()<.6?-1:1;cl.push([pathX(z)+s*(4.6+R()*3.4+Math.max(0,z-26)*.16),z])}cl.push([-4.6,36.3],[-5.4,37.6],[-4.3,33],[6.2,38],[-5.2,30],[-6.2,31.5]);for(const[cx,cz]of cl)for(let j=0;j<(touch?5:11);j++){const x=cx+(R()-.5)*2,z=cz+(R()-.5)*2;if(grassAt(x,z)<.4||x>7&&z<33)continue;fl[R()*3|0].push([x,z,R()*6,1.1+R()*.9])}['flowerw','flowery','flowerv'].forEach((n,i)=>{inst(n,fl[i],grassMat).castShadow=false})}
// дым из трубы и светлячки
const puffT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.4,'#ffffff88');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const smoke=[...Array(14)].map((_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:puffT,color:0x9fb0c6,transparent:true,depthWrite:false,opacity:0}));m.userData.k=i/14;scene.add(m);return m}),chim=V(1.75,5.95,-1.35).multiplyScalar(HS).applyAxisAngle(V(0,1,0),.3).add(V(-11.5,0,-11));
const flies=(()=>{const n=60,a=new Float32Array(n*3),b=[];for(let i=0;i<n;i++)b.push([(R()<.5?-1:1)*(4+R()*9),.4+R()*1.6,12+R()*28,R()*9]);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({map:puffT,color:new T.Color(2.4,1.7,.6),size:.11,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.frustumCulled=false;scene.add(p);return{p,a,b}})();
function ambience(){for(const m of smoke){const k=(m.userData.k+T_*.055)%1;m.position.set(chim.x+k*k*2.6+Math.sin(k*9+T_*.3)*.2*k,chim.y+k*4.2,chim.z);m.scale.setScalar(.5+k*2.3);m.material.opacity=Math.min(1,k*8)*(1-k)*.34}
 flies.b.forEach(([x,y,z,q],i)=>{flies.a[i*3]=x+Math.sin(T_*.4+q)*.8;flies.a[i*3+1]=y+Math.sin(T_*.9+q*2)*.3;flies.a[i*3+2]=z+Math.cos(T_*.35+q)*.8});flies.p.geometry.attributes.position.needsUpdate=true;flies.p.material.opacity=(1-day)*.9;
 spots.forEach((l,i)=>l.intensity=l.userData.i*(1-day*.85)*(1+Math.sin(T_*7+i*2)*.03));glowU.value=lerp(1.5,1,day);if(bloom)bloom.strength=lerp(.34,.12,day)}
// пшеница
const W=[];for(let x=5;x<30;x+=.86)for(let z=-9;z<7;z+=.86){if(Math.hypot(x-15,z+1)<2.3)continue;W.push({x:x+R()*.6,z:z+R()*.6,r:R()*6,s:.85+R()*.4,a:1})}
{const o=[];for(let x=8.5;x<34;x+=touch?1:.62)for(let z=12;z<31;z+=touch?1:.66)if(x>8.6+Math.max(0,z-25)*.5)o.push([x+R()*.5,z+R()*.5,R()*6,.95+R()*.4]);inst('wheat',o,wheatMat).castShadow=false}
const wheat=inst('wheat',W.map(w=>[w.x,w.z,w.r,w.s]),wheatMat),wd=new T.Object3D();wheat.castShadow=false;
function setW(i){const w=W[i];wd.position.set(w.x,height(w.x,w.z),w.z);wd.rotation.set(0,w.r,0);const s=w.s;wd.scale.set(s,s*Math.max(.12,w.a),s);wd.updateMatrix();wheat.setMatrixAt(i,wd.matrix);wheat.instanceMatrix.needsUpdate=true}
// следы
const fs=new T.Shape();[[0,.34],[-.6,.27],[.6,.27]].forEach(([a,l],i)=>{const p=(t,w)=>[Math.sin(a)*l*t+Math.cos(a)*w,Math.cos(a)*l*t-Math.sin(a)*w];const s=i?new T.Shape():fs;[[0,-.045],[.6,-.04],[1,0],[.6,.04],[0,.045]].forEach(([t,w],j)=>j?s.lineTo(...p(t,w)):s.moveTo(...p(t,w)));if(i)(fs.x=fs.x||[]).push(s)});
const fg=new T.ShapeGeometry([fs,...fs.x]);fg.rotateX(-Math.PI/2);const fm=new T.MeshStandardMaterial({color:0x6a3a12,emissive:0xffa038,emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-4,roughness:1});
const prints=new T.InstancedMesh(fg,fm,26);for(let i=0;i<26;i++){const z=31-i*1.05,x=Math.sin(z*.32)*1.5+(i%2?.2:-.2);wd.position.set(x,height(x,z)+.03,z);wd.rotation.set(0,Math.cos(z*.32)*.35,0);wd.scale.setScalar(1.15);wd.updateMatrix();prints.setMatrixAt(i,wd.matrix)}prints.receiveShadow=true;prints.frustumCulled=false;scene.add(prints);
// улики
const clues={};function clue(id,o,x,z){o.position.set(x,height(x,z)+(o.userData.y||0),z);scene.add(o);const g=new T.Mesh(new T.CylinderGeometry(.35,.6,5,20,1,true),new T.MeshBasicMaterial({color:0xffb452,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));g.position.set(x,2.5,z);g.visible=false;scene.add(g);clues[id]={o,g,x,z,on:false,done:false}}
{const p=new T.Mesh(fg,fm);p.scale.setScalar(3.2);p.userData.y=.05;clue('footprint',p,Math.sin(19*.32)*1.5,19);const f=M.feather.clone();f.userData.y=.35;f.scale.setScalar(1.2);clue('feather',f,-4.5,3);const b=M.bullets.clone();b.scale.setScalar(1.1);clue('bullets',b,2.5,-9);const w=new T.Mesh(M.wheat.children[0].geometry,wheatMat);clue('wheat',w,15,-1)}
const mark=new T.Mesh(new T.OctahedronGeometry(.17),new T.MeshBasicMaterial({color:0xffc06a,toneMapped:false}));mark.visible=false;scene.add(mark);
// герои
const hero=put('hero',0,38,Math.PI);const farmer=put('farmer',-7,-3,.5);solid.push([-7,-3,.6]);
const pl={v:V(),yaw:Math.PI,y:0,vy:0,ph:0,dance:0,sp:0};let camYaw=0,camP=.2,camD=touch?6.2:5.4;
const emus=[];function emu(x,z,s=1,hat){const o=put('emu',x,z,0,s);if(hat){const h=new T.Group(),m=new T.MeshStandardMaterial({color:0xb98a45,roughness:.9});const a=new T.Mesh(new T.CylinderGeometry(.23,.24,.02,28),m),b=new T.Mesh(new T.CylinderGeometry(.1,.13,.15,24),m);b.position.y=.08;h.add(a,b);h.position.set(0,.93,.3);bit(o,'neck').add(h)}const e={o,ph:R()*6,sp:0,st:'idle',t:0,tx:x,tz:z,yaw:R()*6,neck:bit(o,'neck'),l:bit(o,'legL'),r:bit(o,'legR'),dip:0};emus.push(e);return e}
for(const[x,z]of[[24,-14],[30,-4],[-26,-18],[28,-20]]){const e=emu(x,z,.95+R()*.15);e.st='lurk';e.o.visible=false};
function run(e,dt,sp){const dx=e.tx-e.o.position.x,dz=e.tz-e.o.position.z,d=Math.hypot(dx,dz);e.sp=lerp(e.sp,d>.5?sp:0,1-Math.exp(-5*dt));if(d>.3){const a=Math.atan2(dx,dz);let k=a-e.yaw;k=Math.atan2(Math.sin(k),Math.cos(k));e.yaw+=k*Math.min(1,6*dt)}const p=e.o.position;p.x+=Math.sin(e.yaw)*e.sp*dt;p.z+=Math.cos(e.yaw)*e.sp*dt;p.y=height(p.x,p.z)+Math.abs(Math.sin(e.ph))*.09*Math.min(1,e.sp/4);e.o.rotation.y=e.yaw;e.ph+=dt*(2+e.sp*1.7);const a=Math.min(1,e.sp/3)*.75;e.l.rotation.x=Math.sin(e.ph)*a;e.r.rotation.x=-Math.sin(e.ph)*a;return d}
// ввод
const K={},joy={x:0,y:0,id:null},look={id:null};
// Отпускание клавиши может не дойти: меню микрофона, Cmd на Mac, другое окно. Тогда героиня шла бы сама, поэтому всё отпускаем.
const freeKeys=()=>{for(const k in K)K[k]=0;joy.id=null;joy.x=joy.y=0;$('joy').style.display='none'};const shutType=()=>{$('say').blur();$('type').classList.remove('on')};
document.addEventListener('visibilitychange',freeKeys);addEventListener('contextmenu',freeKeys);addEventListener('focusin',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')freeKeys()});
addEventListener('keydown',e=>{const A=document.activeElement;if(A&&A!==$('say')&&/^(TEXTAREA|INPUT)$/.test(A.tagName))return;if(A===$('say')){if(e.key==='Escape'||/^Arrow(Up|Down|Left|Right)$/.test(e.code)&&!$('say').value&&!(want&&want.write))shutType();else return}else if(A&&A.tagName==='SELECT'){A.blur();e.preventDefault()}if(e.metaKey||e.ctrlKey||e.altKey){freeKeys();return}if(started&&/^Arrow|^Space$/.test(e.code))e.preventDefault();K[e.code]=1;if(atlas.on)return;if(!started){if((e.code==='Enter'||e.code==='Space')&&document.activeElement===document.body&&$('title').classList.contains('ready')){e.preventDefault();enter()}return}if(e.code==='Space'){e.preventDefault();if(!e.repeat)talk()}if(e.code==='Enter'&&started){e.preventDefault();$('type').classList.add('on');$('say').focus()}if(e.code==='KeyH')showHint();if(e.code==='KeyM'&&!e.repeat)openMean();if(e.code==='Escape')closeMean();if(e.code==='KeyR')repeat();if(e.code==='KeyT')document.body.classList.toggle('noru')});
addEventListener('keyup',e=>{K[e.code]=0;if(e.key==='Meta')freeKeys()});addEventListener('blur',freeKeys);
const cv=$('c');cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(atlas.on)return atlas.down(e);if(touch&&!(game&&game.noJoy)&&e.clientX<innerWidth*.45&&joy.id===null){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;$('joy').style.cssText=`display:block;left:${e.clientX}px;top:${e.clientY}px`}else{look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY}});
cv.addEventListener('pointermove',e=>{if(atlas.on)return atlas.move(e);if(e.pointerId===joy.id){joy.x=clamp((e.clientX-joy.ox)/50,-1,1);joy.y=clamp((e.clientY-joy.oy)/50,-1,1);$('joy').firstChild.style.transform=`translate(${joy.x*34}px,${joy.y*34}px)`}else if(e.pointerId===look.id){camYaw-=(e.clientX-look.x)*.005;camP=clamp(camP+(e.clientY-look.y)*.004,-.05,.9);look.x=e.clientX;look.y=e.clientY;look.t=T_}});
const up=e=>{if(atlas.on)return atlas.up(e.type==='pointerup'?e:null);if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;$('joy').style.display='none'}if(e.pointerId===look.id)look.id=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();if(atlas.on)return atlas.zoom(e.deltaY);camD=clamp(camD+e.deltaY*.005,3,9)},{passive:false});
// речь
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let want=null,rec=null,keep=false,fails=0;
function heardUI(t,c=''){$('heard').textContent=t;$('heard').className=c;clearTimeout(heardUI.t);heardUI.t=setTimeout(()=>$('heard').textContent='',3500)}
function micUI(c){$('mic').className=c;audio.duck(!!c)}
function say(t){clearTimeout(heardUI.t);$('heard').textContent=t;$('heard').className=''}
// Текст виден сразу, пока человек говорит. Ответ засчитывается, как только фраза прозвучала целиком или наступила пауза.
// Главный способ: свои уши в браузере. Запасной (телефон, старый браузер): распознавание самого браузера.
const own=!touch;let earBad=false,dead=false;
let lab=null;/* проверка микрофона слушает сама, без игры */const ears=createEars({busy:()=>lab?audio.busy():audio.busy()||!started||ended||hold||!!document.hidden,calm:()=>!!(want&&want.free),
 onLevel(v,t){if(lab)lab.level(v,t);$('mic').style.setProperty('--lv',v.toFixed(2));$('mic').classList.toggle('talk',t)},
 onState(s,v){if(lab)lab.state(s,v);const m=$('mic');m.className=s==='off'||s==='denied'||s==='nomic'||s==='fail'?'':s==='open'?'wait':'live';audio.duck(!!m.className);if(s!=='dead')dead=false;
  if(s==='open')say('Включаю микрофон');else if(s==='load')say('Игра учится слышать: '+Math.round(v*100)+'%. Это только в первый раз');else if(s==='listen'){say('Говори, я слушаю');mics()}
  else if(s==='think')say('Думаю');else if(s==='dead'&&!dead){dead=true;say('Микрофон молчит. Выбери другой вверху справа');mics(true)}
  else if(s==='denied')heardUI('Микрофон закрыт. Разреши его в браузере или нажми «Написать».');else if(s==='nomic')heardUI('Микрофон не найден или занят. Можно нажать «Написать».');
  else if(s==='fail'){earBad=true;if(ears.on)ears.stop();heardUI('Перехожу на запасной способ. Нажми на микрофон ещё раз.')}},
 onText(t,final,sec){if(lab)return lab.text(t,final);if(!started||ended)return;const w=norm(t);if(want&&want.free){if(w&&final){want.sec+=sec||0;hear([t])}else if(w)say('«'+t+'»');return}if(!w){if(final)say(want?'Не разобрала. Скажи ещё раз':'Говори, я слушаю');return}
  if(!want){if(final){if(/jump|danc/.test(w))hear([t]);else say('«'+t+'»')}return}
  if(!final){say('«'+t+'»');if(!want.many&&like(t,want.p)&&norm(t).split(' ').length>=norm(want.p).split(' ').length){ears.reset();hear([t])}return}
  if(/^(you|the|uh|um|hmm|oh|a|so)$/.test(w))return say('Не разобрала. Скажи ещё раз');hear([t])}});
async function mics(open){const l=await ears.devices(),s=$('micSel'),c=ears.current();s.hidden=l.length<2;s.innerHTML='';for(const d of l){const o=document.createElement('option');o.value=d.deviceId;o.textContent=d.label||'Микрофон';o.selected=d.deviceId===c;s.append(o)}if(open&&!s.hidden){s.classList.add('call');setTimeout(()=>s.classList.remove('call'),6000)}}
$('micSel').onchange=e=>{ears.use(e.target.value);e.target.blur()};$('micSel').onclick=e=>{if(e.target.dataset.o){e.target.dataset.o='';e.target.blur()}else e.target.dataset.o=1};$('micSel').onblur=e=>e.target.dataset.o='';
function talk(){if(!started||ended)return;if(hold)closeMean();if(!own||earBad||!ears.supported)return talkSR();if(want)audio.hush();if(ears.on){say(!want&&audio.busy()?'Дослушай, потом скажешь':ears.ready?'Говори, я слушаю':'Игра ещё учится слышать');return}ears.start()}
/* свободная речь на телефоне: слушаем без остановки, пока человек не закончит */
function freeSR(){if(rec){const r=rec;rec=null;r.stop();return}if(!SR){$('type').classList.add('on');$('say').focus();return heardUI('Этот браузер не слышит речь. Напиши ответ или открой игру в Chrome.')}audio.hush();const w=want,r=rec=new SR();r.lang='en-US';r.continuous=true;r.interimResults=true;micUI('wait');r.onaudiostart=()=>{if(rec===r){micUI('rec');say('Говори, я слушаю')}};
 r.onresult=e=>{if(want!==w)return;for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript.trim();if(!t)continue;if(e.results[i].isFinal)hear([t]);else{w.last=performance.now();say('«'+t+'»')}}};
 r.onerror=e=>{if(/not-allowed|service|capture/.test(e.error)){rec=null;micUI('');heardUI('Микрофон закрыт или занят. Разреши его в браузере или нажми «Написать».')}};
 r.onend=()=>{if(rec!==r)return;rec=null;if(want===w&&!ended)setTimeout(()=>{if(want===w&&!rec)freeSR()},150);else micUI('')};try{r.start()}catch(e){rec=null;micUI('')}}
function talkSR(){if(!started||ended)return;if(want&&want.free)return freeSR();if(rec){keep=false;const r=rec;r.stop();return}if(!SR){$('type').classList.add('on');$('say').focus();return heardUI('Этот браузер не слышит речь. Напиши фразу или открой игру в Chrome.')}
  if(!want&&game&&audio.busy())return heardUI('Дослушай, потом скажешь');audio.hush();keep=phase==='wave';const wave=keep,r=rec=new SR();r.lang=want&&want.lang||(phase==='fuera'?'es-ES':'en-US');r.maxAlternatives=4;r.interimResults=true;r.continuous=wave;
  let any=false,done=false,last='',pause=0,shots=[],fb=0;micUI('wait');say('Секунду, включаю микрофон');
  const wd=setTimeout(()=>{if(rec===r&&$('mic').className==='wait'){any=true;keep=false;heardUI('Микрофон не ответил. Нажми ещё раз или напиши фразу.');r.abort();close()}},6000);
  const ready=()=>{if(rec===r&&!done){clearTimeout(wd);micUI('rec');if(!any)say('Говори, я слушаю')}};
  const close=()=>{if(rec!==r)return;clearTimeout(wd);clearTimeout(pause);clearTimeout(fb);rec=null;micUI('')};
  const accept=a=>{if(done)return;done=true;clearTimeout(pause);clearTimeout(fb);hear(a);try{r.abort()}catch(e){}close()};
  r.onaudiostart=ready;r.onspeechstart=ready;
  r.onresult=e=>{if(done||rec!==r)return;any=true;ready();
    if(wave){for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript,n=(t.toLowerCase().match(/away|a way|shoo|get out/g)||[]).length||(want&&want.k.test(t.toLowerCase())?1:0);if(n>(shots[i]||0)){shots[i]=n;hear([t])}else if(e.results[i].isFinal&&!shots[i])hear([t])}return}
    const f=e.results[e.results.length-1],alts=[...f].map(x=>x.transcript);if(f.isFinal)return accept(alts);
    const t=[...e.results].map(x=>x[0].transcript).join(' ').trim();if(!t||t===last)return;last=t;say('«'+t+'»');
    if(want&&(norm(t).includes(norm(want.p))||(!norm(want.p).includes(' ')&&want.k.test(t.toLowerCase()))))return accept([t]);
    clearTimeout(pause);clearTimeout(fb);const near=want&&want.k.test(t.toLowerCase())&&norm(t).split(' ').length>=norm(want.p).split(' ').length-1;pause=setTimeout(()=>{if(near)return accept([last]);r.stop();fb=setTimeout(()=>accept([last]),250)},near?300:750)};
  r.onerror=e=>{if(done||rec!==r)return;if(e.error==='not-allowed'||e.error==='service-not-allowed'){keep=false;any=true;heardUI('Микрофон закрыт. Разреши его в браузере или нажми «Написать».')}else if(e.error==='network'){keep=false;any=true;heardUI('Браузер не достучался до распознавания речи. Проверь интернет или нажми «Написать».')}else if(e.error==='audio-capture'){keep=false;any=true;heardUI('Микрофон не найден или занят. Можно нажать «Написать».')}};
  r.onend=()=>{if(rec!==r)return;if(!done&&!wave&&last)return accept([last]);const k=keep&&phase==='wave';close();if(k)setTimeout(()=>{if(!rec&&phase==='wave'&&keep)talkSR()},120);else if(!any)heardUI('Не слышно. Нажми и скажи ещё раз.')};
  try{r.start()}catch(e){close();heardUI('Микрофон не включился. Нажми ещё раз.')}}
// какие слова фразы не прозвучали; один раз просим повторить целиком, потом пропускаем дальше
function missed(t,w){if(w.many||w.write||w.lang||w.own||/…|_/.test(w.p)||t.some(x=>/\d/.test(x)))return[];const all=t.map(x=>norm(x).split(' '));return norm(w.p).split(' ').filter(q=>q&&!all.some(l=>l.some(x=>x===q||q.length>3&&like(x,q))))}
// Свободный ответ: копим фразы, пока человек говорит. Закончить: пауза, кнопка «Готово» или написанный ответ.
function endFree(force){const w=want;if(!w||!w.free||!w.buf.length&&!force||w.stop)return;w.stop=true;ears.flush();let n=0;const go=()=>{if(want!==w)return;if(ears.active&&n++<40)return setTimeout(go,100);want=null;if(rec){const r=rec;rec=null;r.onend=null;r.stop();micUI('')}prompt();audio.good();w.f({parts:w.buf,text:w.buf.join(' '),sec:w.sec,time:(performance.now()-w.t0)/1000,typed:w.typed})};go()}
// Слова из фразы, которые не прозвучали, падают в словарик.
const fresh=[];function stumble(w,t=[]){if(w.lang||w.nodict)return;const said=t.flatMap(x=>Dict.split(x).map(q=>Dict.base(q)||norm(q)));const c=[...new Set(Dict.split(w.p).map(Dict.worth).filter(b=>b&&!said.includes(b)))].filter(b=>!t.some(x=>like(x,b))).sort((a,b)=>b.length-a.length).slice(0,2);for(const b of c){const k=Dict.add(b,L[w.id]?w.id:'');if(k&&!fresh.includes(k)){fresh.push(k);toast('В словарик: '+k+', '+Dict.mean(k))}}}
function toast(t){const b=$('toast');b.textContent=t;b.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>b.className='',3200)}
function hear(a,typed){if(want&&want.free){const t=a[0].trim();if(!t)return;want.buf.push(t);want.last=performance.now();heardUI('«'+t+'»','ok');$('hint').textContent=want.buf.join(' ').split(' ').length+' слов';if(typed){want.typed=true;endFree()}return}if(want&&want.write&&!typed){$('type').classList.add('on');$('say').focus();return heardUI('А это нужно написать')}const t=a.map(x=>x.toLowerCase().trim());heardUI('«'+a[0].trim()+'»');
  if(want){const w=want;if(t.some(x=>w.k.test(x)||like(x,w.p))){if(w.own&&!w.near&&norm(t[0]).split(' ').length<(w.min||3)){w.near=true;audio.miss();return heardUI('Есть! А теперь целой фразой: '+(w.g||'I see …'))}const miss=typed?[]:missed(t,w);if(miss.length&&!w.near&&miss.length*2>=norm(w.p).split(' ').length){w.near=true;audio.miss();return heardUI('Почти! Не услышала: '+miss.join(' ')+'. Скажи всю фразу')}fails=0;if(!w.many){want=null;prompt();if(!typed&&!$('say').value)shutType()}heardUI('«'+a[0].trim().replace(/^(.{80}\S*).+$/,'$1 …')+'»'+(miss.length?' Засчитано. Чётче скажи: '+miss.join(' '):''),'ok');audio.good();return w.f(t.join(' '))}fails++;if(w.fail)w.fail();audio.miss();if(!w.own)stumble(w,t);const opened=w.open;showHint();heardUI('Я услышала «'+a[0].trim()+'». '+(!w.g||opened||w.open?'Попробуй: '+w.p:'Вот подсказка, попробуй ещё'));return}
  if(t.some(x=>/jump/.test(x))){pl.vy=5.4;audio.whoosh()}else if(t.some(x=>/dance|dancing/.test(x)))pl.dance=6}
// Подсказка по шагам: первое слово, половина фразы, вся фраза.
function hintAt(w,n){const W=w.p.split(' ');if(/_{3,}/.test(w.g)&&w.hit)return n<2?w.g.replace(/_{3,}/,w.hit[0]+'____'):w.g.replace(/_{3,}/,w.hit.slice(0,Math.ceil(w.hit.length/2))+'____');const g=norm(w.g).split(' ');let k=0;while(k<W.length&&g[k]&&g[k]===norm(W[k]))k++;const c=n<2?k+1:Math.max(k+2,Math.ceil(W.length*.6));return c>=W.length?null:W.slice(0,c).join(' ')+' …'}
function prompt(){const p=$('prompt');if(!want){p.className='';if(line.hide)line.hide();return}const w=want,f=!!w.free;p.className='on';$('phrase').textContent=w.g&&!w.open?(w.step&&!f&&hintAt(w,w.step))||w.g:w.p;$('phrase').classList.toggle('long',$('phrase').textContent.length>46);$('hint').textContent=w.r||'';if(w.write){$('type').classList.add('on');$('say').focus()}const h=$('bHint');h.hidden=!w.g||w.open;h.textContent=f?'С чего начать?':w.hit?(w.step?w.step===1?'Полслова':'Всё слово':'Первая буква'):!w.step?'Первое слово':w.step===1&&hintAt(w,2)?'Ещё кусочек':'Вся фраза';$('bDone').hidden=!f;document.body.classList.toggle('free',f);$('bListen').hidden=!(w.id&&L[w.id]||w.say);$('bListen').textContent=f?'Повторить вопрос':'Послушать'}
function ask(p,r,k,id,f,o={}){if(hold)return held.push(()=>ask(p,r,k,id,f,o));want={p,r,k,id,f,...o,t:T_};if(want.free)Object.assign(want,{buf:[],sec:0,t0:performance.now(),last:performance.now()});fails=0;prompt()}
function showHint(){if(!want&&game)return game.hint();const w=want;if(w&&w.g&&!w.open){w.t=T_;w.step=(w.step||0)+1;if(w.free||w.step>2||!hintAt(w,w.step)){w.open=1;if(!w.free&&!w.own)stumble(w,[w.g])}prompt()}}
function listen(){if(!want)return;const w=want;if(w.say)audio.say('x',['word',w.say,''],null,true);else if(L[w.id])audio.say(w.id,L[w.id],null,true)}
const lineOf=()=>line.l||L[line.id];
function repeat(){if(!line.id)return;line.slow=line.slow===.8?.65:.8;audio.say(line.id,lineOf(),null,line.slow)}
// «Что это значит?»: мир замирает, видно перевод и каждое слово. Нажала на слово: звучит и попадает в словарик.
let hold=false;const held=[];function closeMean(){if(!hold)return;hold=false;$('mean').className='';held.splice(0).forEach(f=>f())}
function openMean(){const l=lineOf();if(!l)return;if(hold)return closeMean();hold=true;const m=$('mean');m.innerHTML='';const el=(t,c,x)=>{const e=document.createElement(t);e.className=c;e.textContent=x;m.append(e);return e};el('p','mEn',l[1]);if(l[2])el('p','mRu',l[2]);const g=el('div','mW','');for(const w of Dict.split(l[1])){const r=Dict.mean(w),b=document.createElement('button'),i=document.createElement('span');b.textContent=w;i.textContent=r||'имя или звук';b.append(i);b.onclick=()=>{b.blur();audio.say('x',['word',w,''],null,true);const k=Dict.add(w,line.id);if(k){b.classList.add('in');toast('В словарик: '+k+', '+Dict.mean(k))}};g.append(b)}el('p','mTip','Нажми на слово: услышишь его, и оно попадёт в словарик.');const x=el('button','mX','Дальше');x.onclick=closeMean;m.className='on'}
$('bSlow').onclick=e=>{e.stopPropagation();e.currentTarget.blur();repeat()};$('bMean').onclick=e=>{e.stopPropagation();e.currentTarget.blur();openMean()};$('bDone').onclick=e=>{e.currentTarget.blur();if(want&&want.free&&!want.buf.length&&!ears.active&&!$('say').value)return heardUI('Сначала скажи хотя бы пару слов');endFree()};
$('phrase').onclick=$('bListen').onclick=e=>{e.currentTarget.blur();listen()};$('bHint').onclick=e=>{e.currentTarget.blur();showHint()};$('bType').onclick=()=>{$('type').classList.add('on');$('say').focus()};$('sub').onclick=repeat;
$('mic').onclick=e=>{talk();e.currentTarget.blur()};
$('type').onsubmit=e=>{e.preventDefault();const v=$('say').value.trim();$('say').value='';if(phase!=='wave'){$('say').blur();$('type').classList.remove('on')}if(v)hear([v],true)};
wall.f=()=>{if(!want)heardUI('Дальше не пройти. Иди за стрелкой')};
// сюжет
let phase='title',started=false,ended=false,T_=0,cine=null,found=0,away=0;const timers=[];const later=(s,f)=>timers.push([T_+s,f]);
function line(id,f,soft){if(hold)return held.push(()=>line(id,f,soft));const l=Array.isArray(id)?id:L[id];line.l=Array.isArray(id)?id:null;line.id=line.l?'x':id;line.slow=0;$('en').textContent=l[1];$('ru').textContent=l[2];$('sub').className='on '+l[0];const tok=line.n=(line.n||0)+1;
 /* пока ждём ответа, реплика остаётся: её можно повторить медленнее и перевести */const hide=()=>{if(line.n===tok&&!soft){if(hold||audio.busy()||want&&!want.many)return setTimeout(hide,1500);$('sub').className=''}};line.hide=null;
 const done=()=>{if(hold)return held.push(done);if(f)f();if(line.n!==tok)return;setTimeout(hide,7000)};audio.say(line.id,l,done)}
const goal=t=>{$('goal').textContent=t};
function word(w,r){$('word').innerHTML='';const a=document.createElement('b'),b=document.createElement('span');a.textContent=w;b.textContent=r;$('word').append(a,b);$('word').className='on';clearTimeout(word.t);word.t=setTimeout(()=>$('word').className='',4000)}
function note(w,ru,why,id){const b=document.createElement('button');b.innerHTML='<b></b> <span></span><i></i>';b.children[0].textContent=w;b.children[1].textContent=ru;b.children[2].textContent=why||'';b.onclick=()=>{b.blur();L[id]?audio.say(id,L[id],null,true):audio.say('x',['word',w,''],null,true)};$('notes').append(b);$('notes').scrollTop=1e6;$('book').classList.add('on')}
function start(){if(started)return;started=true;if(own&&ears.supported)ears.load();setDay(day);$('title').classList.add('off');document.body.classList.add('play');audio.start();phase='dark';camYaw=0;goal('');later(1.2,()=>line('r1'));later(1.3,()=>ask('Light!','Свет!',/\bli(gh|k)?t|light|lite|\bright\b/,'s_light',()=>{lampOn=1;audio.click();note('light','свет','','s_light');phase='trail';goal('Иди по светящимся следам');clues.footprint.on=true;later(.8,()=>{if(!want)line('r2')})}))}
for(const[id,k]of[['tBg','bg'],['tVoice','voice']]){const b=$(id),f=()=>b.setAttribute('aria-pressed',audio.on(k));f();b.onclick=()=>{audio.toggle(k);f();b.blur()}}
{const b=$('tText');let on=true;try{on=localStorage.getItem('gorod-text')!=='0'}catch(e){}const f=()=>{b.setAttribute('aria-pressed',on);document.body.classList.toggle('notext',!on)};f();b.onclick=()=>{on=!on;try{localStorage.setItem('gorod-text',on?'1':'0')}catch(e){}f();b.blur()}}
// Уровень 2: собирается только когда его открыли
const tell=(id,soft)=>new Promise(ok=>line(id,ok,soft));
const askP=(p,r,k,id,o={})=>new Promise(ok=>ask(p,r,k,id,ok,o));
const fade=async f=>{$('fade').classList.add('on');await new Promise(r=>setTimeout(r,650));f();await new Promise(r=>setTimeout(r,120));$('fade').classList.remove('on')};
function paper(){const b=$('letter');b.className='on note';$('lText').innerHTML='';for(const[a,c]of[['To the king.','Царю.'],['The workers are hungry.','Работники голодные.'],['We want bread!','Мы хотим хлеба!']]){const p=document.createElement('p'),i=document.createElement('span');p.textContent=a;i.textContent=c;p.append(i);$('lText').append(p)}}
function book(rows,gap){const b=$('letter');b.className='on note book';$('word').className='';$('lText').innerHTML='';for(const[a,c]of rows){const p=document.createElement('p'),i=document.createElement('span');p.textContent=gap&&a.endsWith(gap)?'The '+gap[0]+' _'.repeat(gap.length-1):a;i.textContent=c;p.append(i);$('lText').append(p)}}
function page(rows){const b=$('letter');b.className='on page';$('lText').innerHTML='';for(const[a,c]of rows){const p=document.createElement('p'),i=document.createElement('span');p.textContent=a;i.textContent=c;p.append(i);$('lText').append(p)}
 $('lGo').textContent='Прочитала';$('lTr').onclick=e=>{e.currentTarget.blur();b.classList.toggle('tr')};b.onclick=e=>{if(b.classList.contains('mini')&&e.target.tagName!=='BUTTON')b.classList.remove('mini')};
 return new Promise(ok=>{$('lGo').onclick=e=>{e.stopPropagation();e.currentTarget.blur();b.classList.add('mini');ok()}})}
function letter(){const b=$('letter');b.className='on';const T=[['Dear pilot!','Дорогой пилот!'],['I live in a red house.','Я живу в красном доме.'],['It is near the river.','Он рядом с рекой.'],['Please drop the candy in my garden.','Пожалуйста, сбрось конфеты в мой сад.'],['Thank you! Peter','Спасибо! Питер']];$('lText').innerHTML='';for(const[a,c]of T){const p=document.createElement('p'),i=document.createElement('span');p.textContent=a;i.textContent=c;p.append(i);$('lText').append(p)}
 $('lHear').onclick=e=>{e.currentTarget.blur();audio.say('let',L.let)};$('lTr').onclick=e=>{e.currentTarget.blur();b.classList.toggle('tr')};b.onclick=e=>{if(b.classList.contains('mini')&&e.target.tagName!=='BUTTON')b.classList.remove('mini')};
 return new Promise(ok=>{$('lGo').onclick=e=>{e.stopPropagation();e.currentTarget.blur();b.classList.add('mini');audio.hush();ok()}})}
const LV={/*NEWLV*/
 24:{make:createLevel24,keys:"WASD или стрелки: ходить<br>Shift быстрее<br>",bloom:0.34,expo:1.03,title:"Ты сделала<br>это!",words:"Весь путь пройден: 24 истории. Последние слова: a candidate, an examiner, to discuss, to disagree, for example, a waste of time, an essay, a mistake. И одно испанское: ¡lo logré! Настоящий балл ставят только на экзамене, поэтому дальше живые разговоры, книги и пробные тесты IELTS."},
 23:{make:createLevel23,keys:"WASD или стрелки: ходить, рулить<br>Shift быстрее<br>",bloom:0.2,expo:1.03,title:"Кто<br>знает?",words:"Твои новые слова: to find out, an article, true, false, not given, it doesn't say anything about, enormous, a footprint, as if, what do you notice, so you mean that, to trust, to check, a source, a fake, proof, a mystery. И одно испанское: ¿quién sabe?"},
 22:{make:createLevel22,keys:"WASD или стрелки: ходить, искать, грести<br>Shift быстрее<br>",bloom:0.24,expo:1.03,title:"Дело<br>не закрыто",words:"Твои новые слова: to disappear, it is made of, a spoon, an air vent, they must have worked, how long did it take, were stolen, were sewn together, a raft, freezing, they might have drowned, to survive, evidence, a quarter past eleven, we don't know if. И одно испанское: ¡buena suerte!"},
 21:{make:createLevel21,keys:"WASD или стрелки: ходить, держать стрелку<br>Shift быстрее<br>",bloom:0.32,expo:1.03,title:"Город<br>из света",words:"Твои новые слова: it wants people to believe, could you explain why, alternating current, direct current, the problem is that, a power station, much further, a wire, next to, in front of, behind, between, opposite, that's a good point, however, in my opinion, an advantage, a disadvantage, on the other hand. И одно испанское: ¡qué maravilla!"},
 20:{make:createLevel20,keys:"Стрелки или WASD: ходить, крутить, рулить<br>Shift быстрее<br>",bloom:0.2,expo:1.03,title:"Тайна<br>раскрыта",words:"Твои новые слова: I'm good at, a crossword, to be allowed to, the settings, the enemy, step by step, it would take, they might be, urgent, a submarine, if we hadn't read them, I wish I could, a codebreaker, to keep a secret, a promise. И одно испанское: es un secreto."},
 19:{make:createLevel19,keys:"WASD или стрелки: ходить, двигать<br>Shift быстрее<br>",bloom:0.3,expo:1.03,title:"Он<br>живой!",words:"Твои новые слова: if it weren't raining, a challenge, he used to, frightened, I have been trying, lightning, to create, a creature, lonely, if they had been kind, the real monster, the author, I wrote it myself, it makes you think. И одно испанское: ¡qué miedo!"},
 18:{make:createLevel18,keys:"WASD или стрелки: грести, красться, ходить<br>Shift быстрее<br>",bloom:0.22,expo:1.03,title:"Да здравствует<br>царица",words:"Твои новые слова: harbour, are you sure, could you, I'm afraid you can't, present, surprise, tell him that, throne, favour, offer, if you help me I will, advice, calm down, together, rule, it says that, he told me that, adviser, promise. И одно испанское: ¡viva la reina!"},
 17:{make:createLevel17,keys:"WASD или стрелки: ходить, водить лупу и фонарь<br>Shift быстрее<br>",bloom:0.2,expo:1.03,title:"Дело<br>закрыто",words:"Твои новые слова: must be, might be, can't be, ink, sleeve, chain, assistant, cellar, tunnel, knees, dig, on the right, on the left, empty, neighbour, bank, we should, hide, steal, polite. И одно испанское: ¡caso cerrado!"},
 16:{make:createLevel16,keys:"WASD или стрелки: ходить, грузить, рулить<br>Shift быстрее<br>",bloom:0.14,expo:1.03,title:"Каменная<br>гора",words:"Твои новые слова: diary, explain, carefully, weigh, broken, level, watch out, almost there, it is getting dark, I have ever seen, we had to, count, truth, remember, I would like, spend the night. И одно испанское: ¡manos a la obra!"},
 2:{make:createLevel2,keys:'WASD или стрелки лететь<br>Shift быстрее<br>',bloom:.12,expo:1.02,title:'Город<br>улыбается',words:'Твои новые слова: ready, river, bridge, church, hungry, candy, wings, drop, letter. И одно испанское: ¡de nada!'},
 3:{make:createLevel3,keys:'WASD или стрелки ходить<br>Shift бежать<br>',bloom:.16,expo:1,title:'Хлеб<br>для всех',words:'Твои новые слова: bread, empty, follow me, work, water, king, pull, heavy, sand, sit down, want. И одно испанское: ¡vamos!'},
 4:{make:createLevel4,keys:'WASD или стрелки ходить и смотреть<br>На небе можно вести мышью<br>Shift быстрее<br>',bloom:.3,expo:1.12,title:'Звёзды<br>целы',words:'Твои новые слова: sky, star, seven, five, nine, bear, bird, lion, hide, book, bag, I took, north. И одно испанское: ¡mira!'},
 5:{make:createLevel5,keys:'WASD или стрелки ходить<br>Shift бежать<br>',bloom:.24,expo:1.05,title:'Город<br>живёт',words:'Твои новые слова: fire, window, wake up, run, big, hole, cheese, under, behind, city, pull down и пять цветов. И одно испанское: ¡corre!'},
 6:{make:createLevel6,keys:'WASD или стрелки: ходить и рулить<br>Shift быстрее<br>',bloom:.1,expo:.92,title:'Все<br>дома',words:'Твои новые слова: we need, take, lost, sea, wave, left, right, sun, island, mountain, get up, down, friends, help. И одно испанское: ¡todos vivos!'},
 98:{make:api=>createTalk(api,school.talk),keys:'',bloom:.16,expo:1.08,title:'Хорошо<br>поговорили',words:''},
 97:{make:api=>createTalk(api,{exam:true}),keys:'',bloom:.12,expo:1.05,title:'Две минуты<br>есть!',words:''},
 99:{make:api=>createRoad(L,load().done)(api),keys:'WASD или стрелки ходить<br>',bloom:.12,expo:1.2,title:'Дорога<br>светится',words:''},
 15:{make:createLevel15,keys:'WASD или стрелки: ходить и вести поезд<br>Shift быстрее<br>',bloom:.18,expo:1.02,title:'Первый этап<br>пройден',words:'Пятнадцать историй позади. Ты спорила, торговалась, шутила, спрашивала и рассказывала сама, без подсказок. Новые слова финала: around the world, alone, beat, this minute, both hands, which way, too expensive, catch, race, promise, terrible, bad luck, another way, special, sign, the fastest, never give up, the most difficult, I learned. И одно испанское: ¡nunca te rindas!'},
 14:{make:createLevel14,keys:'WASD или стрелки ходить<br>Shift быстрее<br>',bloom:.26,expo:1.05,title:'История<br>рассказана',words:'Твои новые слова: once upon a time, there was, poor, his name was, uncle, lying, strange, under the ground, if I touch, first, then, after that, finally, found, dirty, clean, genie, build, palace, tower, stole, stronger than me, fell asleep, leave, happily ever after. И одно испанское: ¡había una vez!'},
 13:{make:createLevel13,keys:'WASD или стрелки: ходить и грести<br>Shift быстрее<br>',bloom:.22,expo:1.05,title:'Тебя<br>послушали',words:'Твои новые слова: I agree, I don\'t agree, you are right, but, I was wrong, persuade, safer, warm, life jacket, empty place, trust, look after, don\'t worry, dangerous, go back, believe, careful, alive, change. И одно испанское: ¡confía en mí!'},
 12:{make:createLevel12,keys:'WASD или стрелки ходить<br>Shift быстрее<br>',bloom:.14,expo:1,title:'Дело<br>раскрыто',words:'Твои новые слова: when, yesterday, did you, was, were, stole, hook, frame, handle, wear, moustache, throw away, behind, remember, letter, wrong. И одно испанское: ¡yo no fui!'},
 11:{make:createLevel11,keys:'WASD или стрелки: ходить и лететь<br>Shift быстрее<br>',bloom:.14,expo:1,title:'Небо<br>открыто',words:'Твои новые слова: why, because, late, reason, smile, sad, cold, window, loud, song, cage, free, wings, left hand, it fell, heavy, tail, hay. И одно испанское: ¿por qué no?'},
 10:{make:createLevel10,keys:'WASD или стрелки ходить<br>Shift быстрее<br>',bloom:.2,expo:1,title:'Война<br>окончена',words:'Твои новые слова: I will, they will, tomorrow, present, wood, horse, tail, wheels, inside, behind the island, burn, a trick, quiet, rope, together, come in. И одно испанское: ¡hasta mañana!'},
 9:{make:createLevel9,keys:'WASD или стрелки: лететь, ходить, целиться<br>Shift быстрее<br>',bloom:.14,expo:1,title:'Ручка<br>спасла всех',words:'Твои новые слова: I can, I can\'t, you must, you must not, land, rock, forty, one hundred, jump out, high, light, mirror, broken, without, metal, smell, still. И одно испанское: ¡lo logramos!'},
 8:{make:createLevel8,keys:'WASD или стрелки ходить<br>Shift быстрее<br>',bloom:.18,expo:1,title:'Хлеб<br>открыл путь',words:'Твои новые слова: how much, coin, price, cheap, too expensive, sell, buy, deal, pillow, mountain, on fire, wait, leave it, life, everybody, the best. И одно испанское: ¿cuánto cuesta?'},
 7:{make:createLevel7,keys:'WASD или стрелки ходить<br>Shift быстрее<br>',bloom:.2,expo:1,title:'Царь<br>найден',words:'Твои новые слова: step, twelve, closed, open, we found, wonderful, smaller than, older, bed, chair, wheel, cup, inside, again, young, knife. И одно испанское: ¡qué maravilla!'}};
async function startN(n){if(started)return;started=true;const c=LV[n],daily=Day.on(),part=n===99?'words':n===98?'talk':'level',words=()=>wordsReady();$('today').textContent=daily?'Сегодня: '+Day.NAMES[part].toLowerCase():'';if(own&&ears.supported)ears.load();document.body.classList.add('day');$('title').classList.add('off');$('fade').classList.add('on');$('fade').textContent='Загружаю историю';audio.start(true);$('book').querySelector('h2').textContent='Блокнот';$('keys').innerHTML=c.keys+'Пробел говорить, Enter написать<br>H подсказка, R повторить';
 const mid=load().mid,from=mid&&mid.n===n?mid.k:0,noted=[];const note2=(...a)=>{if(noted.some(q=>q[0]===a[0]))return;noted.push(a);note(...a)};if(from)for(const a of mid.notes)note2(...a);
 try{game=await c.make({load:async l=>{const o={};let got=0;await Promise.all(l.map(async k=>{o[k]=await loadM(k);$('fade').textContent='Загружаю историю: '+Math.round(++got/l.length*100)+'%'}));return o},tell,ask:askP,line:(id,soft)=>line(id,null,soft),word,note:note2,L,page,goal,audio,K,joy,touch,later,letter,hideLetter(){$('letter').className=''},paper,book,hidePaper(){$('letter').className=''},baked,fade,heard:heardUI,expo:v=>{ren.toneMappingExposure=v},from,mark:k=>{setMid({n,k,notes:noted});if(daily&&k>from&&n<25&&!Day.today().did.includes('level'))pieceDone()},
  ears,school,Dict,daily,endFree,review:(...a)=>school.review(...a),
  sum:t=>{c.words=t},finish(){$('end').querySelector('h1').innerHTML=c.title;$('end').querySelector('p').textContent=c.words;ended=true;if(ears.on)ears.stop();document.body.classList.remove('play');$('sub').className='';$('end').classList.add('on');$('credit').textContent='Голоса: Kokoro. Распознавание речи: Moonshine.'+(n>96&&n<99?' Проверка грамматики: модель vennify/t5-base-grammar-correction, лицензия CC BY-NC-SA.':'')+(n===4?' Рисунки созвездий: Johan Meuris, проект Stellarium, лицензия Free Art License.':'');if(n<25)finish(n);endExtra(part)}})}catch(e){console.error(e);$('fade').textContent='Не загрузилось. Проверь интернет и обнови страницу.';return}
 game.n=n;phase='game';glowU.value=1;if(bloom)bloom.strength=c.bloom;ren.toneMappingExposure=c.expo;size();game.step(.03);document.body.classList.add('play');$('fade').classList.remove('on');setTimeout(()=>$('fade').textContent='',900);game.story()}
const wordsReady=()=>roadReady(load().done)||Dict.due().length>0;
// После каждого куска «15 минут» ведём дальше
function endExtra(part){const d=$('endDict');d.textContent=fresh.length?'В словарик попали: '+fresh.join(', ')+'. Вернутся через пару дней.':'';if(!Day.on())return;const s=Day.did(part,wordsReady()),nx=Day.next(s,wordsReady());$('again').hidden=true;if(nx){$('endMap').textContent='Дальше: '+Day.NAMES[nx].toLowerCase();$('endMap').onclick=()=>go('day')}else{$('endMap').textContent='Открыть город';d.textContent='На сегодня всё! Занимаешься '+Day.days(s.row)+' подряд. '+d.textContent;Day.on(false)}}
function pieceDone(){const s=Day.did('level',wordsReady()),nx=Day.next(s,wordsReady());hold=true;const m=$('mean');m.innerHTML='<p class="mEn">Кусок на сегодня пройден</p><p class="mRu">Место сохранено, продолжишь отсюда.</p>';const b=document.createElement('button'),c=document.createElement('button');b.className='mX';c.className='mX two';b.textContent=nx?'Дальше: '+Day.NAMES[nx].toLowerCase():'Закончить на сегодня';c.textContent='Поиграть ещё';b.onclick=()=>{if(!nx)Day.on(false);go(nx?'day':'map')};c.onclick=closeMean;m.append(b,c);m.className='on'}
function dayPlay(){Day.on(true);const s=Day.today(),nx=Day.next(s,wordsReady())||'talk';if(nx==='words')play(99);else if(nx==='talk'){school.talk.topic=null;play(98)}else{const sv=load(),n=sv.mid?sv.mid.n:[...Array(24)].findIndex((_,i)=>!sv.done[i+1])+1;play(n||97)}}
readLink();let lampOn=0;const toMap=()=>{$('title').classList.add('off');atlas.open(load());if(own&&ears.supported&&!(navigator.connection&&navigator.connection.saveData))ears.load()};const enter=()=>location.hash==='#day'?dayPlay():Object.keys(load().done).length&&!location.hash.startsWith('#play')?toMap():play(+location.hash.slice(5)||1);$('go').onclick=e=>{e.currentTarget.blur();enter()};
const school=createSchool({audio,ears,own,SR,lines:L,lab:f=>{lab=f},heard:heardUI,play(n){Day.on(false);atlas.close();play(n)}});
const atlas=createMap({audio,lines:L,school,loadM,touch,wordsReady,day(){atlas.close();dayPlay()},play(n,fresh){Day.on(false);const f=()=>{atlas.close();if(fresh===true)setMid(null);play(n)};n<97?school.micFirst(f):f()}});
function play(n){return n>1?startN(n):start()}
const info={footprint:['footprint','след','Три пальца. Это не человек.',/foot|print/],feather:['feather','перо','Вор его потерял.',/feather|father|further|weather|fever|heather/],bullets:['bullets','пули','Армия стреляла, но вор вернулся.',/bullet|ballet|pallet|billet|bulet/],wheat:['wheat','пшеница','За ней вор и приходит.',/wheat|weed|wait|weigh|week|white|heat|sweet|\bwe\b|\bwit\b|what/]};
let show3=null;
function meet(id){line('q_'+id);ask(info[id][0],info[id][1],info[id][3],'s_'+id,()=>take(id),{clue:id})}
function take(id){const c=clues[id];c.done=true;c.on=false;c.g.visible=false;found++;audio.pick();word(info[id][0],info[id][1]);note(info[id][0],info[id][1],info[id][2],'s_'+id);const last=found===4;line(id,last?()=>later(.8,()=>{if(phase==='tofarmer')line('r5')}):null);const m=id==='footprint'?new T.Mesh(fg,new T.MeshBasicMaterial({color:0xffa64a,side:T.DoubleSide})):c.o.clone();if(id!=='footprint')scene.remove(c.o);m.userData={t:0,s:id==='footprint'?1.5:id==='bullets'?.6:.7,tilt:id==='footprint'?1.2:0,dy:id==='wheat'||id==='feather'?-.35:-.15};scene.add(m);if(show3)scene.remove(show3);show3=m;
  if(id==='footprint')goal('Иди к воротам');else{goal('Найди улики: '+(found-1)+' из 3');if(last){phase='tofarmer';goal('Расскажи фермеру, что ты нашла')}}}
function talkFarmer(){$('word').className='';if(show3){scene.remove(show3);show3=null}phase='farmer';goal('Ответь фермеру');hero.position.set(-5.6,height(-5.6,-.6),-.6);pl.yaw=Math.atan2(-1.4,-2.4);cine=cam.aspect<1?{p:V(-1.6,2.5,2.6),l:V(-6.2,1.1,-1.6)}:{p:V(-3.4,2.0,-.2),l:V(-6.5,1.4,-2.2)};
  const Q=[['f1','I am a detective','','Я детектив',/detective|\bi am\b|\bi'?m\b/,'s_who'],['f2','It eats wheat','It eats …','Он ест пшеницу',info.wheat[3],'s_eat'],['f3','I found bullets','I found …','Я нашла пули',info.bullets[3],'s_army'],['f8','It lost a feather','It lost a …','Он потерял перо',info.feather[3],'s_lost'],['f9','It is a bird!','It is a b _ _ d','Три пальца, перья, ест зерно. Кто это?',/bird|emu|ostrich|beard|\bbed\b|\bbad\b|burd/,'s_bird']];
  const next=i=>{const q=Q[i];if(!q)return reveal();const put=()=>ask(q[1],q[3],q[4],q[5],()=>next(i+1),{g:q[2]});line(q[0],put)};next(0)}
function reveal(){phase='reveal';want=null;prompt();line('f4');audio.rumble();later(1.8,()=>{cine={p:V(4,3.2,14),l:V(17,1.4,-4),drift:V(-.35,.12,0)};sunT=1;for(const e of emus)scene.remove(e.o);emus.length=0;for(let i=0;i<14;i++){const a=-.9+i*.17;const e=emu(20+Math.cos(a)*(30+R()*9),-2+Math.sin(a)*(30+R()*9),.92+R()*.2,i===4);const w=W[R()*W.length|0];e.tx=w.x;e.tz=w.z;e.st='come'}});later(8.5,()=>{cine=null;hero.position.set(8,height(8,8.4),8.4);pl.yaw=2.5;camYaw=-.62;camP=.24;phase='wave';camP=.24;goal('Прогони птиц: 0 из 12');line('f5');ask('Go away!','Уходите! Кричи каждый раз, когда птицы рядом',/go away|go a way|away|\bgo\b|get out|shoo/,'s_go',shout,{many:true});audio.drums(true)})}
let ring=null,cool=0;function shout(){if(T_<cool)return;cool=T_+.7;pl.shout=.8;audio.shout();const p=hero.position;ring=new T.Mesh(new T.RingGeometry(.92,1,64),new T.MeshBasicMaterial({color:0xffe0a0,transparent:true,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,p.y+.5,p.z);ring.userData.t=0;scene.add(ring);
  let n=0;for(const e of emus.filter(e=>e.st==='come'||e.st==='eat').sort((a,b)=>a.o.position.distanceTo(p)-b.o.position.distanceTo(p))){const d=e.o.position.distanceTo(p);if(d<13&&n<3){n++;away++;e.st='flee';const a=Math.atan2(e.o.position.x-p.x,e.o.position.z-p.z)+(R()-.5)*.5;e.tx=p.x+Math.sin(a)*90;e.tz=p.z+Math.cos(a)*90;audio.boom()}}
  if(!n)heardUI('Подойди ближе и крикни');goal('Прогони птиц: '+Math.min(12,away)+' из 12');if(away>=12&&phase==='wave')win()}
function win(){phase='won';want=null;prompt();keep=false;if(rec)rec.stop();audio.drums(false);goal('');for(const e of emus)if(e.st!=='flee'){e.st='flee';e.tx=e.o.position.x+80;e.tz=-60}later(1.5,()=>line('f6',()=>line('f10',()=>{phase='fuera';const p=hero.position,e=emu(p.x-11,p.z+9,1.12,true);const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);e.tx=p.x+fx*2.6-fz*-1.3;e.tz=p.z+fz*2.6-fx*1.3;e.st='boss';line('f7',()=>ask('¡Fuera!','прочь (по-испански)',/fuera|afuera|fuer|where|further|fleda|fuel|quer/,'s_fuera',()=>{e.st='flee';e.tx=p.x-80;e.tz=p.z+50;audio.shout();audio.boom();later(3,end)}))})))}
function end(){ended=true;if(ears.on)ears.stop();phase='end';document.body.classList.remove('play');$('sub').className='';$('end').classList.add('on');if(audio.voiced())$('credit').textContent='Голоса: Kokoro. Распознавание речи: Moonshine.';cine={p:hero.position.clone().add(V(-5,2.6,7)),l:hero.position.clone().add(V(0,1.3,0)),drift:V(.1,.05,0)};pl.dance=999;finish(1)}
const go=h=>{location.hash=h;location.reload()};$('again').onclick=()=>go(game?'play'+game.n:'play');$('endMap').onclick=$('toMap').onclick=()=>go('map');
let sunT=0;setDay(0);
// кадр
const tmp=V(),clock=new T.Clock(),cl=V(0,1.4,38);cam.position.set(6,2.4,46);
function step(dt){if(hold)return;if(want&&want.free&&!want.stop){if(ears.on&&ears.active)want.last=performance.now();if(want.buf.length&&performance.now()-want.last>(want.quiet||3200)&&!$('say').value)endFree()}T_+=dt;wind.value=T_;if(game){for(let i=timers.length-1;i>=0;i--)if(T_>=timers[i][0]){const f=timers[i][1];timers.splice(i,1);f()}if(want&&want.g&&!want.open&&T_-want.t>10)showHint();game.step(dt);return}for(let i=timers.length-1;i>=0;i--)if(T_>=timers[i][0]){const f=timers[i][1];timers.splice(i,1);f()}
  if(sunT&&day<1)setDay(Math.min(1,day+dt/5));
  const p=hero.position,free=started&&!cine&&!ended;
  let ix=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x,iz=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+joy.y;const il=Math.min(1,Math.hypot(ix,iz));if(!free)ix=iz=0;
  const mv=free&&il>.12,sp=mv?(K.ShiftLeft||K.ShiftRight||(touch&&il>.93)?7.4:4.3)*il:0;pl.sp=lerp(pl.sp,sp,1-Math.exp(-10*dt));
  if(mv){pl.dance=0;const a=Math.atan2(ix,iz)+camYaw;let d=a-pl.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));pl.yaw+=d*Math.min(1,11*dt);}
  const x0=p.x,z0=p.z;p.x+=Math.sin(pl.yaw)*pl.sp*dt;p.z+=Math.cos(pl.yaw)*pl.sp*dt;
  bump(p,solid,.35,0,Math.sin(pl.yaw),Math.cos(pl.yaw),pl.sp<.05?0:pl.sp,dt);
  if(Math.abs(p.z-10)<.45&&Math.abs(p.x)<35&&(Math.abs(p.x)>1.25||!gateOpen))p.z=10+(pl.side>=0?.45:-.45);else pl.side=Math.sign(p.z-10);if(p.z<10)p.x=clamp(p.x,-34,34);p.z=clamp(p.z,-26,56);p.x=clamp(p.x,-45,45);
  pl.vy-=14*dt;pl.y=Math.max(0,pl.y+pl.vy*dt);if(!pl.y)pl.vy=Math.max(0,pl.vy);
  camYaw+=((K.KeyQ?1:0)-(K.KeyE?1:0))*1.7*dt;const rs=dt?Math.min(pl.sp,Math.hypot(p.x-x0,p.z-z0)/dt*1.1):0;const o=pl.ph;pl.ph+=dt*(1.5+rs*2.1);if(rs>1&&!pl.y&&Math.floor(o/Math.PI)!==Math.floor(pl.ph/Math.PI))audio.step();
  const a=Math.min(1,rs/4)*.72,s=Math.sin(pl.ph);pl.dance=Math.max(0,pl.dance-dt);pl.shout=Math.max(0,(pl.shout||0)-dt);const dn=pl.dance>0?1:0,b=T_*7;
  p.y=height(p.x,p.z)+pl.y+Math.abs(s)*.05*a+dn*Math.abs(Math.sin(b))*.12;hero.rotation.y=pl.yaw+dn*Math.sin(b*.5)*.6;
  bit(hero,'legL').rotation.x=s*a+dn*Math.sin(b)*.4;bit(hero,'legR').rotation.x=-s*a-dn*Math.sin(b)*.4;const sh=pl.shout>0?-2.5:0;bit(hero,'armL').rotation.x=-s*a+sh-dn*(2.2+Math.sin(b)*.6);bit(hero,'armR').rotation.x=s*a*.35-(lampOn?.35:0)+sh-dn*(2.2-Math.sin(b)*.6);bit(hero,'head').rotation.y=Math.sin(T_*.6)*.12*(1-a);bit(hero,'head').rotation.x=pl.shout>0?-.25:0;lean(hero,pl.sp*.014);
  lampK=lerp(lampK,lampOn,1-Math.exp(-6*dt));tmp.set(Math.sin(pl.yaw)*1.15-Math.cos(pl.yaw)*.6,1.05,Math.cos(pl.yaw)*1.15+Math.sin(pl.yaw)*.6).add(p);lamp.position.copy(tmp);lamp.intensity=lampK*(13+Math.sin(T_*13)*1.2)*(1-day*.9);fm.emissiveIntensity=lampK*1.5*(1-day);
  ambience();for(const h of heads)h.intensity=lampK*130*(1-day);
  if(phase==='farmer'||phase==='tofarmer'){const q=farmer.position;farmer.rotation.y=lerp(farmer.rotation.y,Math.atan2(p.x-q.x,p.z-q.z),.06);bit(farmer,'armR').rotation.x=-.5-Math.sin(T_*3)*.25*(phase==='farmer'?1:0)}bit(farmer,'head').rotation.y=Math.sin(T_*.8)*.15;
  bit(mill,'rotor').rotation.z+=dt*(1.1+day);
  if(gateOpen&&gateT<1){gateT=Math.min(1,gateT+dt*.9);gate.rotation.y=1.9*(1-(1-gateT)**3)}
  if(phase==='trail'){if(!clues.footprint.done&&!want&&p.distanceTo(clues.footprint.o.position)<2.2)meet('footprint');if(clues.footprint.done&&p.z<14.5&&!gateOpen&&!want&&!pl.g){pl.g=1;line('r3');ask('Open the gate!','открой ворота',/open|gate/,'s_gate',()=>{gateOpen=1;audio.creak();phase='farm';for(const k of['feather','bullets','wheat'])clues[k].on=true;goal('Улики: 0 из 3');later(1.6,()=>{if(!want)line('r4')})})}}
  if(phase==='farm')for(const k in clues){const c=clues[k];if(c.on&&!want&&Math.hypot(p.x-c.x,p.z-c.z)<2.2){meet(k);break}}
  if(want&&want.clue){const c=clues[want.clue];if(Math.hypot(p.x-c.x,p.z-c.z)>4.5){want=null;prompt();$('sub').className=''}}
  if(want&&want.g&&!want.open&&T_-want.t>10)showHint();
  guide(p,dt);
  for(const k in clues){const c=clues[k];c.g.visible=c.on;c.g.material.opacity=.1+Math.sin(T_*2.4)*.04;if(c.on&&k==='feather')c.o.rotation.y+=dt}
  mark.visible=phase==='tofarmer';if(mark.visible){mark.position.set(-7,2.5+Math.sin(T_*3)*.1,-3);mark.rotation.y+=dt*2;if(Math.hypot(p.x+7,p.z+3)<3)talkFarmer()}
  for(let i=emus.length-1;i>=0;i--){const e=emus[i],q=e.o.position,d=q.distanceTo(p);e.t-=dt;let dip=0;
    if(e.st==='lurk'){if(d<17&&e.t<0&&phase!=='dark'){const A=Math.atan2(q.x-p.x,q.z-p.z)+(R()-.5)*1.8;e.tx=clamp(p.x+Math.sin(A)*24,-31,31);e.tz=clamp(p.z+Math.cos(A)*20,-23,7);e.t=3.5;audio.boom();audio.patter()}run(e,dt,e.t>0?9:0);dip=e.t<0?.5+.5*Math.sin(T_*.7+e.ph):0}
    else if(e.st==='come'){if(run(e,dt,6.5)<.9){e.st='eat';e.t=2.5}}
    else if(e.st==='eat'){run(e,dt,0);dip=1;let bi=-1,bd=1.6;W.forEach((w,j)=>{const dd=Math.hypot(w.x-q.x-Math.sin(e.yaw)*.6,w.z-q.z-Math.cos(e.yaw)*.6);if(dd<bd&&w.a>.15){bd=dd;bi=j}});if(bi>=0){W[bi].a-=dt*.5;setW(bi)}if(e.t<0){const w=W[R()*W.length|0];e.tx=w.x;e.tz=w.z;e.st='come'}}
    else if(e.st==='flee'){run(e,dt,11);if(d>70){scene.remove(e.o);emus.splice(i,1);continue}}
    else if(e.st==='boss'){if(run(e,dt,3)<1){e.yaw=Math.atan2(p.x-q.x,p.z-q.z);e.o.rotation.y=e.yaw}}
    e.dip=lerp(e.dip,dip,1-Math.exp(-4*dt));e.neck.rotation.x=e.dip*1.75+Math.sin(e.ph)*.06;e.neck.rotation.y=e.st==='boss'?Math.sin(T_*2)*.3:0}
  if(ring){ring.userData.t+=dt;const k=ring.userData.t/.8;ring.scale.setScalar(1+k*13);ring.material.opacity=1-k;if(k>1){scene.remove(ring);ring=null}}
  // камера
  if(!started){const A=T_*.05+.5;cam.position.lerp(tmp.set(Math.sin(A)*8,2.6,38+Math.cos(A)*8),.02);cl.set(1,1.5,36);cam.lookAt(cl)}
  else if(cine){if(cine.drift)cine.p.addScaledVector(cine.drift,dt);const k=1-Math.exp(-3.2*dt);cam.position.lerp(cine.p,k);cl.lerp(cine.l,k);cam.lookAt(cl)}
  else{const h=1.55,k=1-Math.exp(-12*dt),gy=height(p.x,p.z);tmp.set(p.x+Math.sin(camYaw)*Math.cos(camP)*camD,gy+h+Math.sin(camP)*camD,p.z+Math.cos(camYaw)*Math.cos(camP)*camD);tmp.y=Math.max(tmp.y,height(tmp.x,tmp.z)+.35);cam.position.lerp(tmp,k);cl.lerp(new T.Vector3(p.x,gy+h,p.z),k*1.0);cam.lookAt(cl)}
  if(show3){const u=show3.userData;u.t+=dt;cam.updateMatrixWorld();tmp.set(cam.aspect<1?0:.95,.32+u.dy,-2.7).applyMatrix4(cam.matrixWorld);show3.position.copy(tmp);const z=Math.min(1,u.t*3)*(u.t>4?Math.max(.001,1-(u.t-4)*2):1)*u.s;show3.scale.setScalar(z);show3.rotation.set(u.tilt,u.t*1.6,0);if(u.t>4.5){scene.remove(show3);show3=null}}
  moon.position.set(p.x+88,66,p.z-300);moon.lookAt(cam.position);sun.position.set(p.x+90,lerp(-70,34,day),p.z-330);sun.lookAt(cam.position);dome.position.copy(p);stars.position.copy(p);
  tmp.set(22,day>.5?24:38,-34);key.position.copy(p).add(tmp);key.target.position.copy(p);fill.position.copy(cam.position);fill.position.y+=2;fill.target.position.copy(p);fill.intensity=1.15*(1-day)}
const arrow=(()=>{const sh=new T.Shape();[[0,.42],[.3,-.2],[0,-.05],[-.3,-.2]].forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));const g=new T.ShapeGeometry(sh);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffc05c,side:T.DoubleSide,toneMapped:false,fog:false}));m.visible=false;scene.add(m);return m})();
function guide(p){let t=null;if(!want&&!cine&&!ended){if(phase==='trail')t=clues.footprint.done?[0,12]:[clues.footprint.x,clues.footprint.z];else if(phase==='farm'){let b=1e9;for(const k in clues){const c=clues[k],d=Math.hypot(c.x-p.x,c.z-p.z);if(c.on&&d<b){b=d;t=[c.x,c.z]}}if(t&&p.z>10&&Math.abs(p.x)>1)t=[0,9.5]}else if(phase==='tofarmer')t=[-7,-3]}
  arrow.visible=!!t;if(t){const a=Math.atan2(t[0]-p.x,t[1]-p.z),d=1.35+Math.sin(T_*4)*.12;const k=(d-1.23)*.8;arrow.position.set(p.x+Math.sin(a)*k,height(p.x,p.z)+2.3,p.z+Math.cos(a)*k);arrow.quaternion.copy(cam.quaternion);arrow.rotateZ(a-camYaw-Math.PI)}}
let lampK=0;const heads=[1].map(s=>{const l=new T.SpotLight(0xffd9a0,0,45,.42,.6,1.3);l.position.set(4.2+Math.sin(-.5)*2.2+Math.cos(-.5)*.42*s,1.1,33+Math.cos(-.5)*2.2-Math.sin(-.5)*.42*s);l.target.position.set(l.position.x+Math.sin(-.5)*12,.2,l.position.z+Math.cos(-.5)*12);scene.add(l,l.target);return l});
truck.rotation.y=Math.PI-.25;heads.forEach(l=>{const a=truck.rotation.y,s=0;l.position.set(4.2+Math.sin(a)*2.25+Math.cos(a)*.42*s,1.1,33+Math.cos(a)*2.25-Math.sin(a)*.42*s);l.target.position.set(l.position.x+Math.sin(a)*14,0,l.position.z+Math.cos(a)*14)});
const rd=M.radio.clone();rd.scale.setScalar(.62);rd.position.set(4.2,1.27,33);rd.position.x+=-.1;rd.rotation.y=.4;rd.position.set(3.25,.65,35.25);scene.add(rd);solid.push([3.2,35.2,.6]);
if(Object.keys(load().done).length&&!location.hash.startsWith('#play'))$('go').textContent='Открыть карту';if(location.hash.length>5&&location.hash.startsWith('#play'))$('intro').textContent='Новая история ждёт. Включи звук и микрофон.';$('title').classList.add('ready');if(location.hash==='#day'){const nx=Day.next(Day.today(),wordsReady());$('go').textContent='Дальше';$('intro').textContent=nx?'Следующий шаг: '+Day.NAMES[nx].toLowerCase()+'.':'На сегодня всё сделано.'}if(location.hash==='#map'){Day.on(false);toMap()}
ren.setAnimationLoop(()=>{const raw=clock.getDelta();if(window.__g&&__g.still)return;const dt=Math.min(.05,raw);let left=Math.min(.25,raw);if(raw<.2){slow=raw>.024?slow+1:Math.max(0,slow-1);if(slow>45&&quality>.5){quality*=.8;slow=0;size()}}if(atlas.on){ren.toneMappingExposure=1.05;glowU.value=1.1;if(bloom)bloom.strength=.16;atlas.step(dt);draw(atlas.scene,atlas.cam);return}/* при просадке кадров мир идёт с обычной скоростью, а не в замедлении */while(left>.0005){const d=Math.min(.05,left);step(d);left-=d}draw()});
window.__g={atlas,school,line,ask,pieceDone,get hold(){return hold},openMean,closeMean,showHint,endFree,talk,ears,like,hero,pl,hear,talkFarmer,emus,clues,setWant:()=>want,listen,step:(n)=>{for(let i=0;i<n*30;i++)step(1/30);if(!__g.still)draw()},get game(){return game},play,get s(){return{phase,found,away,want:want&&want.p,write:!!(want&&want.write),calls:ren.info.render.calls,tris:ren.info.render.triangles,day}},cam:(y,p)=>{camYaw=y;camP=p}};
