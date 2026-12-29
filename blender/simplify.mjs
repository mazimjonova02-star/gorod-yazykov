// Облегчить модели людей: npm i @gltf-transform/core @gltf-transform/functions meshoptimizer; node blender/simplify.mjs .4 имя имя (результат в out/)
import {NodeIO} from '@gltf-transform/core';import {weld,simplify} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';
await MeshoptSimplifier.ready;const io=new NodeIO(),D='docs/models/';
for(const a of process.argv.slice(3)){const d=await io.read(D+a+'.glb');const c=()=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+(p.getIndices()||p.getAttribute('POSITION')).getCount()/3,0);const b=c();await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:+process.argv[2],error:.004}));await io.write('out/'+a+'.glb',d);console.log(a,b,c())}
